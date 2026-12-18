/**
 * BL-105 — "the accepted cover becomes the first frame of the video" (PROTOCOL §10.10), Frameback side.
 *
 * Frameback NEVER renders and NEVER generates by itself. Accepting (★ choose, or Approve as final) or changing the cover /
 * thumb of a piece is recorded as ONE general comment on the piece's CURRENT VIDEO review, `request: {kind: "cover",
 * basedOn: <full stem> | null}`. It is an ordinary comment: it enables "Process review", the agent sees it in `watch` /
 * `list --json` / MCP, and gbo-video re-renders the video with that cover when the round is processed. Owner / local only:
 * a reviewer link never creates it (capability `request.create`; `assertRequestAllowed` for the comment routes).
 */
import { promises as fsp } from "node:fs";
import path from "node:path";
import express, { type Express, type Request, type Response } from "express";
import { z } from "zod";
import {
  classify,
  createComment,
  listComments,
  parseAssetName,
  pieceDirs,
  readReview,
  reopenReview,
  updateCommentHuman,
  type Comment,
  type CommentRequest,
  type DiscoveredProject,
} from "../core/index.js";
import { can } from "./capabilities.js";
import { coverArtifactOf, openCoverComment, type CoverArtifactName } from "./cover-state.js";
export { coverArtifactOf, openCoverComment, readCarriedCover } from "./cover-state.js";
import { checkAssetPointers } from "./requests.js";
import { principalOf, resolveProject, sendError, type ProjectIndex } from "./projects.js";
import type { Registry } from "./registry.js";

export class CoverError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

/** The piece's current video: the highest `_vNN` video directly in `entregas/<piece>/`. */
export async function currentVideoOf(projectReal: string, dp: DiscoveredProject, piece: string): Promise<{ rel: string; abs: string } | null> {
  const dirRel = pieceDirs(dp.layout, piece).deliveries;
  const abs = path.join(projectReal, ...dirRel.split("/"));
  let names: string[];
  try {
    const st = await fsp.lstat(abs);
    if (!st.isDirectory() || st.isSymbolicLink()) return null;
    names = await fsp.readdir(abs);
  } catch {
    return null;
  }
  let best: { rel: string; abs: string; v: number } | null = null;
  for (const name of names) {
    const rel = `${dirRel}/${name}`;
    const cls = classify(rel, { layout: dp.layout, template: dp.template });
    const a = cls.asset;
    if (cls.class !== "current" || !a || a.artifact !== "video" || a.sidecar || a.final || a.version == null || a.mediaKind !== "video") continue;
    const st = await fsp.lstat(path.join(abs, name)).catch(() => null);
    if (!st?.isFile() || st.isSymbolicLink()) continue;
    if (!best || a.version > best.v) best = { rel, abs: path.join(abs, name), v: a.version };
  }
  return best ? { rel: best.rel, abs: best.abs } : null;
}

export interface CoverChange {
  result: "created" | "updated" | "unchanged";
  commentId: string;
  /** registered id of the video review the comment lives in */
  rid: string;
}

export interface CoverContext {
  registry: Registry;
  projectReal: string;
  dp: DiscoveredProject;
}

const bodyOf = (basedOn: string | null) =>
  basedOn
    ? `Use ${basedOn} as this video's cover: one frame at the start of the video and the cover art of the MP4.`
    : "No cover: regenerate this video without a cover frame and without cover art.";

/**
 * Records "this video should carry <basedOn>" (or none) as an open general comment on the piece's current video review.
 * `basedOn` is the full stem of a cover-9x16 / thumb-16x9 file of the piece (it must exist). Throws `CoverError`.
 * - no review of that video yet: it is opened (registered) first, like open-review;
 * - the review was delivered (nothing newer): reopened, like "add more feedback"; sent or being processed: 409
 *   `review_in_progress` (the agent is working on that round: it cannot take a new comment, try again after it delivers);
 * - an open cover comment of the same artifact: updated in place when `basedOn` differs, untouched when equal.
 * It never starts anything: the human still presses Process review.
 */
export async function recordCoverChange(ctx: CoverContext, piece: string, basedOn: string | null): Promise<CoverChange> {
  const artifact = coverArtifactOf(piece);
  if (basedOn !== null) {
    const parsed = parseAssetName(`${basedOn}.jpg`);
    if (!parsed.ok || parsed.asset.piece !== piece || parsed.asset.artifact !== artifact || parsed.asset.version == null || parsed.asset.final)
      throw new CoverError(400, "invalid_cover", `basedOn: the full stem of a ${artifact} file of ${piece} (…_${artifact}_b_v03)`);
  }
  const request = { kind: "cover", artifact, basedOn } as CommentRequest;
  const why = await checkAssetPointers(ctx.projectReal, ctx.dp, piece, request, "request");
  if (why) throw new CoverError(400, "invalid_cover", why);

  const video = await currentVideoOf(ctx.projectReal, ctx.dp, piece);
  if (!video) throw new CoverError(409, "no_video", `${piece} has no current video yet: the cover is applied when the agent renders one`);
  const { entry } = await ctx.registry.register(video.abs);
  let review = await readReview(entry.reviewDir);
  if (review.state !== "reviewing") {
    if (review.state === "delivered" || review.state === "closed") {
      try {
        review = await reopenReview(entry.reviewDir);
      } catch {
        throw new CoverError(409, "review_closed", "this version has a newer one: change the cover on the newest version's review");
      }
    } else {
      throw new CoverError(409, "review_in_progress", "the agent is working on this version's round: the cover change can be added when it delivers");
    }
  }
  const open = openCoverComment(await listComments(entry.reviewDir), artifact);
  if (open && (open.request as { basedOn: string | null }).basedOn === basedOn) return { result: "unchanged", commentId: open.id, rid: entry.rid };
  if (open) {
    const c = await updateCommentHuman(entry.reviewDir, open.id, { body: bodyOf(basedOn), request });
    return { result: "updated", commentId: c.id, rid: entry.rid };
  }
  const c = await createComment(entry.reviewDir, {
    anchor: { scope: "video" },
    category: "other",
    action: null,
    priority: "must",
    body: bodyOf(basedOn),
    request,
  });
  return { result: "created", commentId: c.id, rid: entry.rid };
}

export interface CoverRoutesOptions {
  index: ProjectIndex | null;
  registry: Registry;
}

const Body = z.object({ path: z.string().min(1).max(4096), piece: z.string().min(1).max(80), basedOn: z.string().min(2).max(200).nullable() }).strict();

const sendCoverError = (res: Response, e: CoverError) => sendError(res, e.status, e.code, e.message);

/** `POST /api/project/cover {path, piece, basedOn}` (`basedOn: null` = no cover). Owner / local (capability `request.create`). */
export function mountCoverRoutes(app: Express, opts: CoverRoutesOptions): void {
  app.post("/api/project/cover", express.json({ limit: "8kb" }), (req: Request, res: Response, next) => {
    res.setHeader("Cache-Control", "no-store");
    // defense in depth: the app middleware already ran mayCall
    if (!can(principalOf(req, res), "request.create")) return sendError(res, 403, "forbidden", "not available for this access");
    void (async () => {
      const body = Body.safeParse(req.body);
      if (!body.success) return sendError(res, 400, "invalid_request", `${body.error.issues[0]?.path.join(".") || "body"}: ${body.error.issues[0]?.message ?? "invalid"}`);
      const found = await resolveProject(opts.index, res, body.data.path);
      if (!found) return;
      if (found.dp.template !== "v1") return sendError(res, 409, "template_required", "Adopt the template first: covers are tied to a piece of a project with proyecto.json");
      const projectReal = await fsp.realpath(found.abs);
      res.json(await recordCoverChange({ registry: opts.registry, projectReal, dp: found.dp }, body.data.piece, body.data.basedOn));
    })().catch((e) => {
      if (res.headersSent) return;
      if (e instanceof CoverError) return sendCoverError(res, e);
      next(e);
    });
  });
}
