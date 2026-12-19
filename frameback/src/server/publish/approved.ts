/**
 * The only files that can be published: the current approved final of a piece, proven by its SHA-256 (PROTOCOL §10.11).
 *
 * The expected hash is the one the approval wrote in the manifest; a final approved before BL-132 has none and is compared
 * with the version it was copied from. The file is held open from the check to the end of the upload and hashed again
 * while it is read, so what leaves is what was approved, also if the name or the content changes meanwhile.
 */
import { createHash } from "node:crypto";
import { constants as FS, promises as fsp } from "node:fs";
import type { FileHandle } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { checkRelPath, classify, parseManifest, type ArtifactKey, type DiscoveredProject, type FinalPointer } from "../../core/index.js";
import { currentSource, readFinalState } from "../final-state.js";
import { openedInside } from "../files.js";
import { plainDir, readManifestRaw } from "../finals.js";
import type { MediaFile } from "./provider.js";

export class PublishError extends Error {
  constructor(public status: number, public code: string, message: string, public extra: Record<string, unknown> = {}) {
    super(message);
  }
}

const CHUNK = 1024 * 1024;
const MAX_CACHED = 200;

/** Hashes by file identity (the change time cannot be set back by writing), so a check and its confirmation hash once. */
export class HashCache {
  private map = new Map<string, string>();

  private static async key(fh: FileHandle): Promise<string> {
    const st = await fh.stat({ bigint: true });
    return [st.dev, st.ino, st.size, st.mtimeNs, st.ctimeNs].join(":");
  }

  /** null: `cachedOnly` and not hashed before, or the file changed while it was read. */
  async of(fh: FileHandle, cachedOnly = false): Promise<string | null> {
    const key = await HashCache.key(fh);
    const hit = this.map.get(key);
    if (hit || cachedOnly) return hit ?? null;
    const hash = createHash("sha256");
    const buf = Buffer.allocUnsafe(CHUNK);
    for (let pos = 0; ; ) {
      const { bytesRead } = await fh.read(buf, 0, CHUNK, pos);
      if (!bytesRead) break;
      hash.update(buf.subarray(0, bytesRead));
      pos += bytesRead;
    }
    if ((await HashCache.key(fh)) !== key) return null;
    const sha = hash.digest("hex");
    if (this.map.size >= MAX_CACHED) this.map.delete(this.map.keys().next().value!);
    this.map.set(key, sha);
    return sha;
  }
}

export interface ApprovedFile extends MediaFile {
  /** project-relative */
  rel: string;
  abs: string;
  /** the approved version */
  from: string;
  approvedAt: string;
  /** the bytes read by `open()` were not the approved ones */
  changed: boolean;
  close(): Promise<void>;
}

async function openPlain(projectReal: string, rel: string): Promise<FileHandle | null> {
  const dir = await plainDir(projectReal, path.posix.dirname(rel), false);
  if (!dir) return null;
  const abs = path.join(dir, path.posix.basename(rel));
  let fh: FileHandle;
  try {
    fh = await fsp.open(abs, FS.O_RDONLY | FS.O_NOFOLLOW | FS.O_NONBLOCK);
  } catch (e) {
    const code = (e as NodeJS.ErrnoException).code;
    if (code === "ENOENT") return null;
    throw new PublishError(403, "outside_root", code === "ELOOP" ? "the final must not be a symlink" : "the final is not readable");
  }
  const st = await fh.stat();
  if (st.isFile() && (await openedInside(fh.fd, st, projectReal, abs))) return fh;
  await fh.close();
  throw new PublishError(403, "outside_root", "the final is not a plain file of the project");
}

/**
 * Opens the approved final of `artifact`, or throws why it cannot be published. `cachedOnly`: for the second check, under
 * the project lock: a file that was not hashed just before counts as changed instead of being read again.
 */
export async function openApproved(projectAbs: string, dp: DiscoveredProject, piece: string, artifact: ArtifactKey, hashes: HashCache, cachedOnly = false): Promise<ApprovedFile> {
  const what = artifact === "video" ? "video" : "cover";
  if (!dp.manifestFile) throw new PublishError(409, "template_required", "this project has no manifest, so nothing is approved as final");
  const projectReal = await fsp.realpath(projectAbs);
  const parsed = parseManifest((await readManifestRaw(path.join(projectReal, dp.manifestFile))).text);
  if (!parsed.ok) throw new PublishError(409, "invalid_manifest", "the project manifest is invalid, fix it first");
  const fresh: DiscoveredProject = { ...dp, manifest: parsed.manifest };
  const finals = parsed.manifest.finals;
  const pointer = finals && Object.hasOwn(finals, piece) ? (finals[piece] as Partial<Record<ArtifactKey, FinalPointer>>)[artifact] : undefined;
  if (!pointer) throw new PublishError(409, "no_final", `the ${what} of this piece is not approved as final`);
  const lex = checkRelPath(pointer.file);
  const cls = lex.ok ? classify(lex.rel, { layout: dp.layout, template: dp.template }) : null;
  if (!lex.ok || cls?.class !== "final" || cls.asset?.piece !== piece || cls.asset.artifact !== artifact || cls.asset.sidecar)
    throw new PublishError(409, "no_final", `the manifest does not point to a final ${what} of this piece`);
  if (artifact === "video" && (await readFinalState(projectReal, fresh, piece))?.reopened)
    throw new PublishError(409, "final_reopened", "this final was reopened for changes: approve a version again before publishing");

  const opened = await openPlain(projectReal, lex.rel);
  if (!opened) throw new PublishError(409, "no_final", `the approved ${what} is missing from the final folder`);
  const fh: FileHandle = opened;
  try {
    const { size } = await fh.stat();
    const sha256 = await hashes.of(fh, cachedOnly);
    let expected = pointer.sha256 ?? null;
    if (!expected) {
      const src = await openPlain(projectReal, await currentSource(projectReal, fresh, piece, pointer.from, artifact)).catch(() => null);
      expected = src ? await hashes.of(src, cachedOnly).finally(() => src.close()) : null;
      if (!expected) throw new PublishError(409, "final_unverifiable", `this ${what} was approved before Frameback kept its fingerprint and the version it came from is gone: approve a version again`);
    }
    if (!sha256 || sha256 !== expected) throw new PublishError(409, "final_changed", `the ${what} in the final folder is not the one that was approved: approve a version again`);

    const file: ApprovedFile = {
      rel: lex.rel,
      abs: path.join(projectReal, ...lex.segments),
      name: path.posix.basename(lex.rel),
      size,
      sha256,
      from: pointer.from,
      approvedAt: pointer.at,
      changed: false,
      close: () => fh.close().catch(() => undefined),
      open: () => Readable.from(verified(), { objectMode: false }),
    };
    /** One chunk is held back until the whole content is proven, so a changed file never arrives complete. */
    async function* verified(): AsyncGenerator<Buffer> {
      const hash = createHash("sha256");
      let held: Buffer | null = null;
      for (let pos = 0; pos < size; ) {
        const { bytesRead, buffer } = await fh.read(Buffer.allocUnsafe(Math.min(CHUNK, size - pos)), 0, undefined, pos);
        if (!bytesRead) break;
        const chunk = buffer.subarray(0, bytesRead);
        hash.update(chunk);
        pos += bytesRead;
        if (held) yield held;
        held = chunk;
      }
      if (hash.digest("hex") !== sha256 || (await fh.stat()).size !== size) {
        file.changed = true;
        throw new Error("the file is not the approved one");
      }
      if (held) yield held;
    }
    return file;
  } catch (e) {
    await fh.close().catch(() => undefined);
    throw e;
  }
}
