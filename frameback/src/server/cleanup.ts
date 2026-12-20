/**
 * EP-009 (BL-146): free the space of a finished piece. With an approved final, the versions BEFORE the approved one
 * (videos, covers, texts) go to the Trash after the owner's OK.
 *
 * Always kept, whatever happens: the finals; the version each final came from and everything newer; any version that was
 * ever approved; a round where the owner chose a variant after the approval; files another file of the project links to;
 * and, because they are never candidates, sidecars, subtitles, reviews, comments, history, publishing records and any file
 * whose name does not follow the convention. An artifact without an approved final keeps every version.
 */
import { createHash } from "node:crypto";
import { promises as fsp } from "node:fs";
import path from "node:path";
import type { Express } from "express";
import { z } from "zod";
import {
  ARTIFACT_KEYS,
  FREED_FILE,
  PIECE_RE,
  classify,
  legacyVersionOf,
  pieceSearchDirs,
  readFreed,
  readReview,
  reviewDirForVideo,
  type ArtifactKey,
  type CleanupFile,
  type CleanupPlan,
  type CleanupResult,
  type DiscoveredProject,
  type FinalPointer,
  type FreedFile,
} from "../core/index.js";
import { blockersOf, type BusyDeps } from "./busy.js";
import { currentSource } from "./final-state.js";
import { FinalError, appendLog, lstatOrNull, plainDir, withFreshManifest, withProjectLock, writeFileSynced } from "./finals.js";
import { baseOf, pieceBaseOf } from "./piece-base.js";
import { resolveProject, type ProjectIndex } from "./projects.js";
import { parseBody, spaceRoute } from "./space-guard.js";
import { discard, stage, type StageItem, type Trash } from "./trash.js";
import { linkTarget, walk } from "./walk.js";

export type Removable = CleanupFile & { ino: number; mtimeMs: number; nlink: number };
export interface PieceVersions {
  finals: ArtifactKey[];
  noFinal: ArtifactKey[];
  remove: Removable[];
  keep: { file: string; why: string }[];
}

const KIND_OF = (a: ArtifactKey) => (a === "video" ? "video" : a === "post" ? "text" : "image");

/** Every path of the project (relative) a symlink of the project leads to. */
export async function linkedPaths(projectReal: string): Promise<Set<string>> {
  const out = new Set<string>();
  for (const w of await walk(projectReal)) if (w.kind === "link") out.add((await linkTarget(projectReal, w.rel)).inside ?? "");
  return out;
}

/** Which versions of the piece could go and which stay, from the disk. `dp` with a fresh manifest. */
export async function pieceVersions(projectReal: string, dp: DiscoveredProject, piece: string, linked: Set<string>): Promise<PieceVersions> {
  const out: PieceVersions = { finals: [], noFinal: [], remove: [], keep: [] };
  if (dp.template !== "v1" || dp.manifestError) return out;
  const base = await pieceBaseOf(projectReal, dp, piece);
  const pointers = (dp.manifest?.finals?.[piece] ?? {}) as Partial<Record<ArtifactKey, FinalPointer>>;

  for (const artifact of ARTIFACT_KEYS) {
    const versions: Removable[] = [];
    for (const dir of new Set(pieceSearchDirs(dp.layout, piece, artifact))) {
      const abs = await plainDir(projectReal, dir, false).catch(() => null);
      for (const name of abs ? await fsp.readdir(abs) : []) {
        const file = `${dir}/${name}`;
        const { class: cls, asset } = classify(file, { layout: dp.layout, template: dp.template });
        if ((cls !== "current" && cls !== "previous") || !asset || asset.sidecar || asset.final || asset.version === null) continue;
        if (asset.piece !== piece || asset.artifact !== artifact || asset.mediaKind !== KIND_OF(artifact) || (base && baseOf(asset) !== base)) continue;
        const st = await lstatOrNull(path.join(abs!, name));
        if (st?.isFile()) versions.push({ file, artifact, version: asset.version, size: st.size, ino: st.ino, mtimeMs: st.mtimeMs, nlink: st.nlink });
      }
    }
    const pointer = pointers[artifact];
    if (!pointer?.from) {
      if (versions.length) out.noFinal.push(artifact);
      continue;
    }
    const keepAll = (why: string) => void out.keep.push(...versions.map((v) => ({ file: v.file, why })));
    const copy = await lstatOrNull(path.join(projectReal, ...pointer.file.split("/")));
    const source = await currentSource(projectReal, dp, piece, pointer.from, artifact);
    const finalVersion = legacyVersionOf(path.posix.basename(source));
    if (!copy?.isFile() || !copy.size) {
      keepAll("its approved final is missing from the final folder");
      continue;
    }
    if (finalVersion === null) {
      keepAll("Frameback cannot tell which version the final came from");
      continue;
    }
    out.finals.push(artifact);
    for (const v of versions.sort((a, b) => a.version - b.version || (a.file < b.file ? -1 : 1))) {
      const why = v.version === finalVersion ? "the final came from it" : v.version > finalVersion ? "it is newer than the final" : linked.has(v.file) ? "another file of the project links to it" : v.nlink > 1 ? "it shares its data with another file, so removing it frees nothing" : await reviewKeeps(projectReal, v.file, pointer);
      if (why) out.keep.push({ file: v.file, why });
      else out.remove.push(v);
    }
  }
  return out;
}

/** What the version's own review says about keeping it; null = nothing. */
async function reviewKeeps(projectReal: string, file: string, pointer: FinalPointer): Promise<string | null> {
  const dir = reviewDirForVideo(path.join(projectReal, ...file.split("/")));
  if (!(await lstatOrNull(path.join(dir, "review.json")))) return null;
  const review = await readReview(dir).catch(() => null);
  if (!review) return "its review cannot be read";
  if (review.approvedFinal) return "it was approved as final before";
  if (review.choice && review.choice.at > pointer.at) return "you chose a variant of it after approving the final";
  return null;
}

const hashOf = (files: Removable[], pointers: unknown) => createHash("sha256").update(JSON.stringify([files.map((f) => [f.file, f.size, f.mtimeMs, f.ino]), pointers ?? null])).digest("hex");

/** Adds names to `.frameback/freed.json` (under the project lock). Returns the undo. */
export async function recordFreed(projectReal: string, fbDir: string, files: string[], by: FreedFile["by"], at: string): Promise<() => Promise<void>> {
  const target = path.join(fbDir, FREED_FILE);
  const st = await lstatOrNull(target);
  if (st && !st.isFile()) throw new FinalError(403, "outside_root", `${FREED_FILE} must be a regular file`);
  const before = st ? await fsp.readFile(target, "utf8") : null;
  const all = Object.fromEntries(await readFreed(projectReal));
  for (const f of files) all[path.posix.basename(f)] = { path: f, at, by };
  await writeFileSynced(target, JSON.stringify({ schemaVersion: 1, files: all }, null, 2) + "\n");
  return () => (before === null ? fsp.rm(target, { force: true }) : writeFileSynced(target, before));
}

export const toItem = (f: Removable): StageItem => ({ rel: f.file, ino: f.ino, size: f.size, mtimeMs: f.mtimeMs });

/** `ia_calle – freed by Frameback 2026-12-20 10.15.07` (names a person finds in the Trash; no `/` nor `:`). */
export function trashNameOf(dp: DiscoveredProject, now: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  const day = `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
  return `${path.posix.basename(dp.path).slice(0, 80)} – freed by Frameback ${day} ${p(now.getHours())}.${p(now.getMinutes())}.${p(now.getSeconds())}`;
}

export interface CleanupDeps extends BusyDeps {
  trash: Trash;
}

async function planOf(projectReal: string, dp: DiscoveredProject, piece: string, linked: Set<string>) {
  const fresh = await withFreshManifest(projectReal, dp);
  const v = await pieceVersions(projectReal, fresh, piece, linked);
  return { ...v, planHash: hashOf(v.remove, fresh.manifest?.finals?.[piece]) };
}

export async function cleanupPlan(abs: string, dp: DiscoveredProject, piece: string, deps: CleanupDeps): Promise<CleanupPlan> {
  const projectReal = await fsp.realpath(abs);
  const [unavailable, blockers, v] = await Promise.all([deps.trash.unavailable(), blockersOf(abs, dp, deps, piece), linkedPaths(projectReal).then((l) => planOf(projectReal, dp, piece, l))]);
  return {
    piece,
    unavailable,
    blockers,
    finals: v.finals,
    remove: v.remove.map(({ file, artifact, version, size }) => ({ file, artifact, version, size })),
    bytes: v.remove.reduce((n, f) => n + f.size, 0),
    keep: v.keep,
    noFinal: v.noFinal,
    planHash: v.planHash,
  };
}

/** Throws the first reason why not. */
export async function assertFree(abs: string, dp: DiscoveredProject, deps: CleanupDeps, piece?: string): Promise<void> {
  const unavailable = await deps.trash.unavailable();
  if (unavailable) throw new FinalError(501, "unavailable", unavailable);
  const blockers = await blockersOf(abs, dp, deps, piece);
  if (blockers.length) throw new FinalError(409, "busy", blockers[0].message, { blockers });
}

export async function cleanup(abs: string, dp: DiscoveredProject, input: { piece: string; planHash: string; principal: string }, deps: CleanupDeps): Promise<CleanupResult> {
  const projectReal = await fsp.realpath(abs);
  await assertFree(abs, dp, deps, input.piece);
  const linked = await linkedPaths(projectReal); // reads every folder: not under the lock
  const now = new Date();
  const at = now.toISOString();
  const { staged, files, undo } = await withProjectLock(projectReal, async (fbDir) => {
    const plan = await planOf(projectReal, dp, input.piece, linked);
    if (plan.planHash !== input.planHash) throw new FinalError(409, "plan_stale", "the files changed since you looked: nothing was moved. Look at the list again");
    if (!plan.remove.length) throw new FinalError(409, "nothing_to_free", "there is nothing to free in this piece");
    // written first: whoever looks meanwhile finds the reason of a missing file (a name counts only while it is missing)
    const undo = await recordFreed(projectReal, fbDir, plan.remove.map((f) => f.file), "cleanup", at);
    const staged = await stage(projectReal, trashNameOf(dp, now), plan.remove.map(toItem)).catch(async (e) => {
      await undo().catch(() => undefined);
      throw e;
    });
    return { staged, files: plan.remove, undo };
  });
  await discard(staged, deps.trash).catch(async (e) => {
    await withProjectLock(projectReal, undo).catch(() => undefined);
    throw e;
  });
  const removed = files.map((f) => f.file);
  const bytes = files.reduce((n, f) => n + f.size, 0);
  // the log is a trace: the files are already in the Trash
  await withProjectLock(projectReal, (fbDir) => appendLog(fbDir, { at, actor: "human", principal: input.principal, action: "cleanup", piece: input.piece, removed, bytes, trash: staged.name })).catch(() => undefined);
  return { piece: input.piece, removed, bytes, trashName: staged.name };
}

const Body = z.object({ path: z.string().min(1).max(4096), piece: z.string().regex(PIECE_RE), planHash: z.string().regex(/^[0-9a-f]{64}$/), confirm: z.literal(true) }).strict();

export function mountCleanupRoutes(app: Express, deps: CleanupDeps & { index: ProjectIndex | null }): void {
  spaceRoute(app, "get", "/api/project/cleanup", async (req, res) => {
    const piece = String(req.query.piece ?? "");
    if (!PIECE_RE.test(piece)) throw new FinalError(400, "invalid_request", "piece: invalid");
    const found = await resolveProject(deps.index, res, req.query.path);
    if (found) return cleanupPlan(found.abs, found.dp, piece, deps);
  });
  spaceRoute(app, "post", "/api/project/cleanup", async (req, res) => {
    const body = parseBody(Body, req.body);
    const found = await resolveProject(deps.index, res, body.path);
    if (found) return cleanup(found.abs, found.dp, { piece: body.piece, planHash: body.planHash, principal: String(res.locals.principal) }, deps);
  });
}
