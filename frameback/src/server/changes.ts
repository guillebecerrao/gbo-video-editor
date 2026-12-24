/**
 * BL-168 — GET /api/reviews/:rid/changes: what changed since the previous version of the chain (core/changes.ts).
 * Owner and local only, like `previous` (a reviewer never learns the earlier versions). Reads only: the previous
 * review's frozen timeline or, when it was never reviewed, the previous video's sidecar.
 */
import path from "node:path";
import type { Express, Request } from "express";
import { diffRounds, shapeOfTimeline, type RoundChangesView } from "../core/changes.js";
import { readReview, readTimeline, resolveChainVideo, resolvePreviousReviewDir, resolveTimeline, type Timeline } from "../core/index.js";
import { can } from "./capabilities.js";
import { principalOf, sendError } from "./projects.js";
import type { RegistryEntry } from "./registry.js";

export async function reviewChanges(reviewDir: string): Promise<RoundChangesView> {
  const prevDir = await resolvePreviousReviewDir(reviewDir).catch(() => null);
  let previous: string | null = prevDir ? await readReview(prevDir).then((r) => path.basename(r.video.file), () => null) : null;
  let before: Timeline | null = prevDir ? await readTimeline(prevDir) : null;
  if (!before) {
    const video = await resolveChainVideo(reviewDir, "previous").catch(() => null);
    if (video) {
      previous = path.basename(video.abs);
      before = (await resolveTimeline(video.abs).catch(() => null))?.timeline ?? null;
    }
  }
  if (!previous) return { previous: null, reason: "no_previous", spans: [] };
  const after = await readTimeline(reviewDir);
  if (!before || !after) return { previous, reason: "no_timeline", spans: [] };
  return { previous, ...diffRounds(shapeOfTimeline(before), shapeOfTimeline(after)) };
}

export function mountChangesRoute(app: Express, opts: { entryOf: (req: Request) => RegistryEntry }): void {
  app.get("/api/reviews/:rid/changes", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    // the capability middleware already refused a reviewer; checked again so the data never depends on one guard
    if (!can(principalOf(req, res), "review")) return sendError(res, 403, "forbidden", "not available for this access");
    void (async () => res.json(await reviewChanges(opts.entryOf(req).reviewDir)))().catch(next);
  });
}
