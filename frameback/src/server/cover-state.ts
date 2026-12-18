/** BL-105: pure helpers shared by the package scan and the cover routes (kept apart from cover.ts to avoid an import cycle). */
import { promises as fsp } from "node:fs";
import path from "node:path";
import { COVER_ARTIFACTS, Timeline, type Comment } from "../core/index.js";

export type CoverArtifactName = (typeof COVER_ARTIFACTS)[number];
/** Which artifact is the cover of a piece's video: the horizontal thumb for `yt`, the vertical cover for `reel` and `feed`. Never cover-4x5. */
export function coverArtifactOf(piece: string): CoverArtifactName {
  return piece.split("-")[0] === "yt" ? "thumb-16x9" : "cover-9x16";
}

const OPEN = new Set(["open", "reopened"]);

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

