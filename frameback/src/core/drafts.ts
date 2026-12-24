/**
 * BL-164 (PROTOCOL §9.9.2): a draft is reviewed in low resolution; approving it asks for the full-quality render of the
 * same montage. The montage is what the timeline says is cut, kept and muted, never how it is shown.
 */
import { createHash } from "node:crypto";
import type { Timeline } from "./schema.js";

/** A key order that does not depend on how the producer wrote the file. */
function stable(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(stable);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort().map((k) => [k, stable((v as Record<string, unknown>)[k])]));
  return v;
}

/** SHA-256 of duration, cover, coverFrames, tracks and muted: the same in a draft and in its full-quality render. */
export function montageOf(t: Timeline): string {
  const m = { duration: t.duration ?? null, cover: t.cover ?? null, coverFrames: t.coverFrames ?? 0, tracks: t.tracks, muted: t.muted ?? [] };
  return createHash("sha256").update(JSON.stringify(stable(m))).digest("hex");
}

export const isDraftTimeline = (t: { quality?: unknown } | null | undefined): boolean => typeof t?.quality === "string" && t.quality.trim().toLowerCase() === "draft";
