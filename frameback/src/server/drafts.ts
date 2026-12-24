/**
 * BL-164 (PROTOCOL §9.9.2): is a version a draft? Its timeline sidecar says so now, or its review froze it so. Both are
 * read (a sidecar changed after the review does not turn a reviewed draft into a final), never following a symlink.
 */
import { promises as fsp } from "node:fs";
import path from "node:path";
import { REVIEW_DIR_NAME, Timeline, readReview, resolveTimeline, reviewExists, type FrozenTimeline } from "../core/index.js";

const MAX_SIDECAR = 64 * 1024 ** 2;

async function plainFile(abs: string): Promise<boolean> {
  const st = await fsp.lstat(abs).catch(() => null);
  return !!st && st.isFile() && st.size <= MAX_SIDECAR;
}

export interface DraftState {
  draft: boolean;
  /** the sidecar as it is now (null: none or invalid) */
  live: FrozenTimeline | null;
  /** the review of the version (absolute), and the sha1 of the sidecar it froze */
  reviewAbs: string | null;
  frozenHash: string | null;
}

/** `srcAbs`: the versioned file (a regular file inside the project, already checked by the caller). */
export async function draftStateOf(srcAbs: string): Promise<DraftState> {
  const dir = path.dirname(srcAbs);
  const stem = path.basename(srcAbs, path.extname(srcAbs));
  const sidecar = path.join(dir, `${stem}.timeline.json`);
  let live: FrozenTimeline | null = null;
  let rawDraft = false;
  if (await plainFile(sidecar)) {
    const text = await fsp.readFile(sidecar, "utf8").catch(() => "");
    try {
      rawDraft = (JSON.parse(text) as { quality?: unknown })?.quality === "draft"; // also when the rest does not parse
    } catch {
      /* not JSON */
    }
    live = await resolveTimeline(srcAbs, { timelinePath: sidecar }).catch(() => null);
  }
  let reviewAbs: string | null = null;
  let frozenDraft = false;
  let frozenHash: string | null = null;
  const rd = path.join(dir, REVIEW_DIR_NAME, stem);
  const rst = await fsp.lstat(rd).catch(() => null);
  if (rst?.isDirectory() && (await reviewExists(rd))) {
    reviewAbs = rd;
    const review = await readReview(rd).catch(() => null);
    frozenHash = review?.timeline?.sourceHash ?? null;
    const file = review?.timeline?.file;
    const frozenAbs = file && path.basename(file) === file ? path.join(rd, file) : null;
    if (frozenAbs && (await plainFile(frozenAbs))) {
      try {
        const parsed = Timeline.safeParse(JSON.parse(await fsp.readFile(frozenAbs, "utf8")));
        frozenDraft = parsed.success && parsed.data.quality === "draft";
      } catch {
        /* unreadable: the live sidecar decides */
      }
    }
  }
  return { draft: rawDraft || live?.timeline.quality === "draft" || frozenDraft, live, reviewAbs, frozenHash };
}
