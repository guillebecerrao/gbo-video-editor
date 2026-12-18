/** BL-105: pure helpers shared by the package scan and the cover routes (kept apart from cover.ts to avoid an import cycle). */
import { promises as fsp } from "node:fs";
import path from "node:path";
import { COVER_ARTIFACTS, Timeline, type Comment } from "../core/index.js";

export type CoverArtifactName = (typeof COVER_ARTIFACTS)[number];
const OPEN = new Set(["open", "reopened"]);
/**
 * Which artifact is the cover of a video: by its DISPLAYED aspect ratio (2 % tolerance), never by the piece id (BL-105):
 * 9:16 → cover-9x16, 16:9 → thumb-16x9, 4:5 → cover-4x5. Any other ratio (or an unknown size): null, no cover suggested.
 */
export function coverArtifactForSize(width: number | null | undefined, height: number | null | undefined): CoverArtifactName | null {
  if (!width || !height || width <= 0 || height <= 0) return null;
  const r = width / height;
  const near = (w: number, h: number) => Math.abs(r / (w / h) - 1) <= 0.02;
  if (near(9, 16)) return "cover-9x16";
  if (near(16, 9)) return "thumb-16x9";
  if (near(4, 5)) return "cover-4x5";
  return null;
}

/** The open cover request of an artifact on a video review's comments (at most one: a new choice replaces it). */
export function openCoverComment(comments: readonly Comment[], artifact: string): Comment | null {
  return comments.find((c) => c.request?.kind === "cover" && OPEN.has(c.human.status) && (c.request.artifact ?? artifact) === artifact) ?? null;
}

/** The cover a video carries, from its timeline sidecar (`cover`, `coverFrames`): null without a sidecar. Read only. */
export async function readCarriedCover(videoAbs: string): Promise<{ cover: string | null; coverFrames: number } | null> {
  const sidecar = path.join(path.dirname(videoAbs), `${path.basename(videoAbs, path.extname(videoAbs))}.timeline.json`);
  try {
    const st = await fsp.lstat(sidecar);
    if (!st.isFile() || st.isSymbolicLink() || st.size > 64 * 1024 * 1024) return null;
    const parsed = Timeline.safeParse(JSON.parse(await fsp.readFile(sidecar, "utf8")));
    if (!parsed.success) return null;
    return { cover: parsed.data.cover ?? null, coverFrames: parsed.data.coverFrames ?? (parsed.data.cover ? 1 : 0) };
  } catch {
    return null;
  }
}


// ----------------------------------------------------------- queued change --

/**
 * A cover change made while the piece's video review was sent / being processed: kept here, owned by Frameback, until the
 * review that can take it opens (PROTOCOL §10.10). `.frameback/cover-pending.json` = `{ "<piece>": {basedOn, artifact, at} }`;
 * the last choice replaces the previous one (one entry per piece). Producers never write it.
 */
export interface PendingCover {
  basedOn: string | null;
  artifact: CoverArtifactName;
  at: string;
}
export const COVER_PENDING_FILE = "cover-pending.json";
const FRAMEBACK = ".frameback";
const queue = new Map<string, Promise<unknown>>();

const pendingPath = (projectReal: string) => path.join(projectReal, FRAMEBACK, COVER_PENDING_FILE);

export async function readPendingCovers(projectReal: string): Promise<Record<string, PendingCover>> {
  try {
    const dir = await fsp.lstat(path.join(projectReal, FRAMEBACK));
    if (!dir.isDirectory() || dir.isSymbolicLink()) return {};
    const st = await fsp.lstat(pendingPath(projectReal));
    if (!st.isFile() || st.isSymbolicLink() || st.size > 64 * 1024) return {};
    const raw = JSON.parse(await fsp.readFile(pendingPath(projectReal), "utf8")) as Record<string, PendingCover>;
    const out: Record<string, PendingCover> = {};
    for (const [piece, v] of Object.entries(raw)) {
      if (/^[a-z0-9-]{1,80}$/.test(piece) && v && typeof v === "object" && (v.basedOn === null || typeof v.basedOn === "string") && (COVER_ARTIFACTS as readonly string[]).includes(v.artifact)) out[piece] = { basedOn: v.basedOn, artifact: v.artifact, at: String(v.at ?? "") };
    }
    return out;
  } catch {
    return {};
  }
}

/** Sets (or, with null, clears) the queued change of a piece. Serialized per project; atomic write. */
export function setPendingCover(projectReal: string, piece: string, value: PendingCover | null): Promise<void> {
  const run = (queue.get(projectReal) ?? Promise.resolve()).catch(() => undefined).then(async () => {
    const all = await readPendingCovers(projectReal);
    if (value) all[piece] = value;
    else delete all[piece];
    const dir = path.join(projectReal, FRAMEBACK);
    const st = await fsp.lstat(dir).catch(() => null);
    if (st && (st.isSymbolicLink() || !st.isDirectory())) throw new Error(".frameback is not a plain folder");
    if (!st) await fsp.mkdir(dir).catch((e: NodeJS.ErrnoException) => (e.code === "EEXIST" ? undefined : Promise.reject(e)));
    const tmp = `${pendingPath(projectReal)}.${process.pid}.${Date.now()}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(all, null, 2), { flag: "wx" });
    await fsp.rename(tmp, pendingPath(projectReal));
  });
  queue.set(projectReal, run);
  return run;
}
