/** Express app implementing the HTTP contract in src/core/api.ts. */
import { promises as fs } from "node:fs";
import path from "node:path";
import express, { type NextFunction, type Request, type RequestHandler, type Response } from "express";
import { ZodError, z } from "zod";
import {
  HumanStatus,
  NewComment,
  CommentPatch,
  StoreError,
  ChainAmbiguousError,
  ChainOutsideError,
  resolveChainVideo,
  VERSION,
  VideoInfo,
  acceptProposal,
  addThreadMessage,
  computeWaveform,
  countComments,
  createComment,
  exists,
  fromReview,
  lastSeq,
  listComments,
  p,
  readComment,
  readPresence,
  readReview,
  checkVideo,
  readTimeline,
  readScript,
  listScriptVersions,
  readScriptVersion,
  deriveAutoScript,
  validateTarget,
  type ScriptTarget,
  reopenReview,
  setHumanStatus,
  setSnapshot,
  submitReview,
  updateCommentHuman,
  updateVideoInfo,
  type CreateCommentRequest,
  type Health,
  type ReviewBundle,
  type ReviewPresence,
  type RegisterReviewResponse,
  type ReviewSummary,
  type Waveform,
} from "../core/index.js";
import { InvalidVideoError, VideoChangedError, VIDEO_EXTENSIONS, splitVersion } from "./prepare.js";
import type { Registry, RegistryEntry } from "./registry.js";
import {
  EXPIRED_PAGE,
  FailureLimiter,
  ownerCookieName,
  shareCookieName,
  TOO_MANY_PAGE,
  UNAUTHORIZED_PAGE,
  cookieValue,
  hostnameOf,
  isTrustedLocal,
  keyMatches,
  ownerLandingPage,
  plainAddress,
  redirectPathWithoutKey,
  type ShareConfig,
  type ShareLink,
} from "./share.js";
import { mayCall, type Principal } from "./capabilities.js";
import { mountAdoptRoutes } from "./adopt.js";
import { mountFileRoutes } from "./files.js";
import { mountFinalRoutes, type FinalOptions } from "./finals.js";
import { mountProjectRoutes } from "./projects.js";
import { mountUploadRoutes, type UploadOptions } from "./uploads.js";
import { streamEvents } from "./sse.js";

export interface AppOptions {
  registry: Registry;
  /** directory with the built web UI (index.html + assets); undefined => a "build the UI" notice page */
  webDir?: string;
  /** dev mode: the Vite dev server proxies to us, so accept its localhost origin */
  dev?: boolean;
  /** `--share`: untrusted peers may connect, but only with the key (query once, then cookie) and only to review routes */
  share?: ShareConfig;
  /** share links for `/api/share` (trusted local clients only) */
  shareLinks?: (rid?: string) => ShareLink[];
  /** override the share-mode failure limiter (tests) */
  limiter?: FailureLimiter;
  /** projects root (`frameback serve --root`); without it GET /api/projects answers `root.configured: false` */
  root?: string;
  /** resumable uploads to raw/ (N7): `maxUploadBytes` from `--max-upload-gb`; tests inject the rest */
  uploads?: UploadOptions;
  /** "Approve as final" (N9): tests inject free space, link and faults */
  finals?: FinalOptions;
}

const COMMENT_ID = /^c-\d{4,}$/;
const DATA_URL = /^data:image\/jpe?g;base64,/i;
const JSON_LIMIT = "15mb";
const CSP = "frame-ancestors 'none'; default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'";
/** `--dev`: only the Vite dev server (web/vite.config.ts) may talk to the API cross-origin. */
export const DEV_UI_PORT = 5173;
const LOCAL_HOST = /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/;
const DEV_ORIGIN = new RegExp(`^http://(127\\.0\\.0\\.1|localhost|\\[::1\\]):${DEV_UI_PORT}$`);

class HttpError extends Error {
  constructor(public status: number, message: string, public code?: string) {
    super(message);
  }
}

const RegisterBody = z.object({
  video: z.string().min(1),
  edl: z.string().optional(),
  timeline: z.string().optional(),
  script: z.string().optional(),
  noScript: z.boolean().optional(),
  carry: z.boolean().optional(),
  force: z.boolean().optional(),
});
const StatusBody = z.object({ status: HumanStatus });
const ThreadBody = z.object({ text: z.string().min(1) });
const AcceptProposalBody = z.object({ revision: z.number().int().positive() });
const VideoInfoBody = VideoInfo.omit({ file: true, fingerprint: true }).partial();

type Handler = (req: Request, res: Response) => Promise<unknown> | unknown;
const route = (fn: Handler): RequestHandler => (req, res, next) => {
  Promise.resolve(fn(req, res)).catch(next);
};

export function createApp(opts: AppOptions): express.Express {
  const { registry } = opts;
  const app = express();
  app.disable("x-powered-by");
  const waveforms = new Map<string, Promise<Waveform | null>>();

  // Local-only guard: DNS rebinding (foreign Host) and cross-site requests (foreign Origin) never reach a route.
  const share = opts.share;
  app.use((req, _res, next) => {
    const host = req.headers.host ?? "";
    if (!LOCAL_HOST.test(host) && !(share && share.hosts.includes(hostnameOf(host)))) return next(new HttpError(403, "forbidden host"));
    const origin = req.headers.origin;
    if (origin && origin !== `http://${host}` && !(opts.dev && DEV_ORIGIN.test(origin))) {
      return next(new HttpError(403, "forbidden origin"));
    }
    next();
  });
  // Share mode (see share.ts / SECURITY.md): trusted local clients keep full access; everyone else needs a key. The
  // reviewer key (in review links) reaches only the review routes; the owner key (terminal only) is the `owner`
  // principal of EP-006 §9. Which principal may call which route is decided below by `mayCall` (capabilities.ts).
  if (share) {
    const limiter = opts.limiter ?? new FailureLimiter();
    const ownerName = ownerCookieName(share);
    const shareName = shareCookieName(share);
    const clearOwner = `${ownerName}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`;
    app.use((req, res, next) => {
      // S3: only the addresses we chose to listen on (a socket on any other interface is refused)
      if (!share.listen.has(plainAddress(req.socket.localAddress))) return next(new HttpError(403, "forbidden interface"));
      res.setHeader("Referrer-Policy", "no-referrer");
      if (isTrustedLocal(req)) return next();
      res.locals.remote = true;
      res.setHeader("Cache-Control", "no-store");
      const peer = plainAddress(req.socket.remoteAddress);
      if (limiter.blocked(peer)) return res.status(429).setHeader("Retry-After", "60").type("html").send(TOO_MANY_PAGE);
      if (Date.now() >= share.expiresAt) return res.status(401).type("html").send(EXPIRED_PAGE);
      const maxAge = () => Math.max(1, Math.floor((share.expiresAt - Date.now()) / 1000));
      // owner link (`?key=<owner key>`): upgrades this browser even if it already holds a reviewer cookie
      if (req.method === "GET" && keyMatches(share.ownerKey, req.query.key)) {
        res.append("Set-Cookie", `${ownerName}=${share.ownerKey}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge()}`);
        res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'; base-uri 'none'");
        res.setHeader("X-Frame-Options", "DENY");
        res.setHeader("X-Content-Type-Options", "nosniff");
        return res.status(200).type("html").send(ownerLandingPage(redirectPathWithoutKey(req.originalUrl)));
      }
      let principal: Principal | undefined;
      const ownerCookie = cookieValue(req.headers.cookie, ownerName);
      if (ownerCookie !== undefined) {
        if (keyMatches(share.ownerKey, ownerCookie)) principal = "owner";
        else {
          // forged, or left over from an earlier run: counts as a failed attempt (so a reviewer cannot guess the owner
          // key without limit) and is cleared, so a stale cookie does not keep failing
          limiter.fail(peer);
          res.append("Set-Cookie", clearOwner);
        }
      }
      if (!principal && keyMatches(share.key, cookieValue(req.headers.cookie, shareName))) principal = "reviewer";
      if (!principal) {
        if (req.method === "GET" && keyMatches(share.key, req.query.key)) {
          res.append("Set-Cookie", `${shareName}=${share.key}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge()}`);
          return res.redirect(302, redirectPathWithoutKey(req.originalUrl));
        }
        if (ownerCookie === undefined) limiter.fail(peer); // a bad owner cookie was already counted
        return res.status(401).type("html").send(UNAUTHORIZED_PAGE);
      }
      res.locals.principal = principal;
      next();
    });
  }
  // EP-006 §9: one capability check before every route. Without --share every client is the trusted local one.
  app.use((req, res, next) => {
    const principal: Principal = res.locals.principal ?? "local";
    res.locals.principal = principal; // route handlers (projects.ts) authorize with the same principal
    if (!mayCall(principal, req.method, req.path)) return next(new HttpError(403, "not available from another computer", "forbidden"));
    next();
  });
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    // the UI is never meant to be framed: a hostile page could clickjack "Process review" or deletes
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Content-Security-Policy", CSP);
    next();
  });

  const entryOf = (req: Request): RegistryEntry => {
    const entry = registry.get(String(req.params.rid));
    if (!entry) throw new HttpError(404, `unknown review '${req.params.rid}'`);
    return entry;
  };
  const commentId = (req: Request): string => {
    const id = String(req.params.id);
    if (!COMMENT_ID.test(id)) throw new HttpError(400, `invalid comment id '${id}'`);
    return id;
  };

  const summary = async (e: RegistryEntry): Promise<ReviewSummary> => {
    const [review, counts] = await Promise.all([readReview(e.reviewDir), countComments(e.reviewDir)]);
    return {
      rid: e.rid,
      reviewDir: e.reviewDir,
      videoName: path.basename(e.videoPath),
      state: review.state,
      counts: { total: counts.total, pending: counts.pending, prepared: counts.prepared, applied: counts.applied, needs_info: counts.needs_info, reopened: counts.reopened },
    };
  };

  const json = express.json({ limit: JSON_LIMIT });

  // ----------------------------------------------------------------- reviews --

  app.get("/api/health", (_req, res) => {
    const health: Health = { app: "frameback", version: VERSION, pid: process.pid, ...(share ? { share: true } : {}) };
    res.json(health);
  });

  // Links for a later `frameback open --share` that attaches to this server. Trusted local clients only.
  app.get("/api/share", (req, res) => {
    if (!share || !isTrustedLocal(req)) throw new HttpError(404, "not found");
    const rid = typeof req.query.rid === "string" ? req.query.rid : undefined;
    const links = opts.shareLinks?.(rid) ?? [];
    res.json({ links, urls: links.map((l) => l.url), mode: share.mode, expiresAt: new Date(share.expiresAt).toISOString() });
  });

  app.get("/api/reviews", route(async (_req, res) => {
    const list = await Promise.all(registry.list().map(summary));
    // remote peers never see absolute paths of this machine
    res.json(res.locals.remote ? list.map(({ reviewDir: _dir, ...rest }) => rest) : list);
  }));

  app.post("/api/reviews", json, route(async (req, res) => {
    const body = RegisterBody.parse(req.body);
    const { entry, prepared } = await registry.register(body.video, { edlPath: body.edl, timelinePath: body.timeline, scriptPath: body.script, noScript: body.noScript, carry: body.carry, force: body.force });
    const response: RegisterReviewResponse = { ...(await summary(entry)), carried: prepared.carried, warnings: prepared.warnings };
    res.json(response);
  }));

  app.get("/api/reviews/:rid", route(async (req, res) => {
    const entry = entryOf(req);
    const [review, timeline, script, comments, seq] = await Promise.all([
      readReview(entry.reviewDir),
      readTimeline(entry.reviewDir),
      readScript(entry.reviewDir),
      listComments(entry.reviewDir),
      lastSeq(entry.reviewDir),
    ]);
    const bundle: ReviewBundle = {
      rid: entry.rid,
      review,
      videoUrl: `/media/${entry.rid}/video`,
      videoName: path.basename(entry.videoPath),
      timeline,
      script,
      scriptStatus: script ? review.script?.status ?? null : null,
      comments,
      lastSeq: seq,
      versions: await listVersions(entry, registry),
      next: await chainLink(entry, "next"),
      previous: await chainLink(entry, "previous"),
      videoStatus: await checkVideo(entry.reviewDir),
    };
    res.json(bundle);
  }));

  app.get("/api/reviews/:rid/video-status", route(async (req, res) => {
    res.json(await checkVideo(entryOf(req).reviewDir));
  }));

  app.get("/api/reviews/:rid/script-versions", route(async (req, res) => {
    res.json(await listScriptVersions(entryOf(req).reviewDir));
  }));

  app.get("/api/reviews/:rid/script-versions/:vid", route(async (req, res) => {
    const doc = await readScriptVersion(entryOf(req).reviewDir, String(req.params.vid));
    if (!doc) throw new HttpError(404, "unknown script version");
    res.json(doc);
  }));

  // BL-077: is an agent listening and how far it read (from <reviewDir>/.cursors/, read-only; reviewer link included)
  app.get("/api/reviews/:rid/presence", route(async (req, res) => {
    const presence: ReviewPresence = await readPresence(entryOf(req).reviewDir);
    res.json(presence);
  }));

  app.get("/api/reviews/:rid/timeline", route(async (req, res) => {
    res.json(await readTimeline(entryOf(req).reviewDir));
  }));

  app.post("/api/reviews/:rid/submit", route(async (req, res) => {
    res.json(await submitReview(entryOf(req).reviewDir));
  }));

  app.post("/api/reviews/:rid/reopen", route(async (req, res) => {
    res.json(await reopenReview(entryOf(req).reviewDir));
  }));

  app.post("/api/reviews/:rid/video-info", json, route(async (req, res) => {
    res.json(await updateVideoInfo(entryOf(req).reviewDir, VideoInfoBody.parse(req.body)));
  }));

  app.get("/api/reviews/:rid/waveform", route(async (req, res) => {
    const entry = entryOf(req);
    const buckets = Math.min(4000, Math.max(50, parseInt(String(req.query.buckets ?? "1000"), 10) || 1000));
    const key = `${entry.rid}:${buckets}`;
    let pending = waveforms.get(key);
    if (!pending) {
      pending = computeWaveform(entry.videoPath, buckets);
      waveforms.set(key, pending);
    }
    const waveform = await pending;
    if (!waveform) {
      waveforms.delete(key);
      throw new HttpError(404, "waveform unavailable (ffmpeg missing or no audio track)");
    }
    res.json(waveform);
  }));

  app.get("/api/reviews/:rid/events", (req, res, next) => {
    try {
      const entry = entryOf(req);
      const fromHeader = parseInt(String(req.headers["last-event-id"] ?? ""), 10);
      const fromQuery = parseInt(String(req.query.since ?? ""), 10);
      const since = Math.max(0, Number.isFinite(fromQuery) ? fromQuery : 0, Number.isFinite(fromHeader) ? fromHeader : 0);
      streamEvents(req, res, entry.reviewDir, since);
    } catch (e) {
      next(e);
    }
  });

  // ---------------------------------------------------------------- comments --

  app.get("/api/reviews/:rid/comments", route(async (req, res) => {
    res.json(await listComments(entryOf(req).reviewDir));
  }));

  app.get("/api/reviews/:rid/comments/:id", route(async (req, res) => {
    res.json(await readComment(entryOf(req).reviewDir, commentId(req)));
  }));

  app.post("/api/reviews/:rid/comments", json, route(async (req, res) => {
    const entry = entryOf(req);
    const body = req.body as Partial<CreateCommentRequest>;
    const comment = NewComment.parse(body?.comment);
    const snapshot = decodeSnapshot(body?.snapshotDataUrl);
    assertAnchorFits(comment.anchor, (await readReview(entry.reviewDir)).video.duration);
    if (comment.anchor.target) await assertTargetExists(entry.reviewDir, comment.anchor.target);
    res.status(201).json(await createComment(entry.reviewDir, comment, { snapshot }));
  }));

  app.patch("/api/reviews/:rid/comments/:id", json, route(async (req, res) => {
    const entry = entryOf(req);
    const id = commentId(req);
    const patch = CommentPatch.parse(req.body);
    if (patch.anchor) assertAnchorFits(patch.anchor, (await readReview(entry.reviewDir)).video.duration);
    // same rule as POST: a new or changed target must exist in the frozen script (an unchanged one, e.g. a carried
    // target flagged `missing`, is kept as is)
    const target = patch.anchor?.target;
    if (target && JSON.stringify(target) !== JSON.stringify((await readComment(entry.reviewDir, id)).anchor.target ?? null)) {
      await assertTargetExists(entry.reviewDir, target);
    }
    res.json(await updateCommentHuman(entry.reviewDir, id, patch));
  }));

  app.put("/api/reviews/:rid/comments/:id/snapshot", express.raw({ type: "image/jpeg", limit: JSON_LIMIT }), route(async (req, res) => {
    const entry = entryOf(req);
    const id = commentId(req);
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) throw new HttpError(400, "expected an image/jpeg body");
    res.json(await setSnapshot(entry.reviewDir, id, assertJpeg(req.body)));
  }));

  app.post("/api/reviews/:rid/comments/:id/status", json, route(async (req, res) => {
    const { status } = StatusBody.parse(req.body);
    res.json(await setHumanStatus(entryOf(req).reviewDir, commentId(req), status));
  }));

  app.delete("/api/reviews/:rid/comments/:id", route(async (req, res) => {
    res.json(await setHumanStatus(entryOf(req).reviewDir, commentId(req), "deleted"));
  }));

  // BL-041: the reviewer accepts the agent's script change proposal (the frozen script never changes)
  app.post("/api/reviews/:rid/comments/:id/accept-proposal", json, route(async (req, res) => {
    const { revision } = AcceptProposalBody.parse(req.body);
    res.json(await acceptProposal(entryOf(req).reviewDir, commentId(req), revision));
  }));

  app.post("/api/reviews/:rid/comments/:id/thread", json, route(async (req, res) => {
    const { text } = ThreadBody.parse(req.body);
    res.json(await addThreadMessage(entryOf(req).reviewDir, commentId(req), "human", text));
  }));

  // ------------------------------------------------------------------- media --

  app.get("/media/:rid/video", route(async (req, res) => {
    const entry = entryOf(req);
    await sendRegisteredFile(res, entry.videoPath);
  }));

  app.get("/media/:rid/snapshots/:file", route(async (req, res) => {
    const entry = entryOf(req);
    const m = /^(c-\d{4,})\.jpg$/.exec(String(req.params.file));
    if (!m) throw new HttpError(400, "invalid snapshot name");
    await sendRegisteredFile(res, p.snapshot(entry.reviewDir, m[1]));
  }));

  for (const direction of ["next", "previous"] as const) {
    app.get(`/media/:rid/${direction}`, route(async (req, res) => {
      const entry = entryOf(req);
      // BL-074: a dead stored link is re-resolved by name inside the project (and persisted for `next`)
      const found = await resolveChainVideo(entry.reviewDir, direction);
      if (!found) throw new HttpError(404, `no ${direction} version yet`);
      const { entry: other } = await registry.register(found.abs, { carryFrom: direction === "next" ? entry.reviewDir : undefined });
      res.redirect(302, `/?r=${encodeURIComponent(other.rid)}`);
    }));
  }

  // ---------------------------------------------------------------- projects --

  const { index } = mountProjectRoutes(app, { registry, root: opts.root, summary });
  mountUploadRoutes(app, { ...opts.uploads, index });
  mountFileRoutes(app, { index, registry });
  mountFinalRoutes(app, { ...opts.finals, index });
  mountAdoptRoutes(app, { index, registry });

  // --------------------------------------------------------------- static UI --

  app.use("/api", (_req, _res, next) => next(new HttpError(404, "not found")));
  app.use("/media", (_req, _res, next) => next(new HttpError(404, "not found")));
  if (opts.webDir) {
    const webDir = opts.webDir;
    // in share mode, keep the no-store set for remote peers
    app.use(express.static(webDir, { index: false, cacheControl: !share }));
    app.get("*", (_req, res) => res.sendFile(path.join(webDir, "index.html")));
  } else {
    app.get("*", (_req, res) => {
      res
        .status(200)
        .type("html")
        .send(
          "<!doctype html><meta charset=utf-8><title>Frameback</title>" +
            "<body style=\"font:16px system-ui;max-width:40rem;margin:4rem auto;padding:0 1rem\">" +
            "<h1>Frameback</h1><p>The web UI is not built. Run <code>npm run build:web</code> and reload.</p>",
        );
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const { status, body } = toHttpError(err);
    if (res.locals.remote) body.error = redactPaths(body.error);
    if (status >= 500) process.stderr.write(`frameback: ${err instanceof Error ? err.stack : String(err)}\n`);
    if (res.headersSent) return res.end();
    const headers = (err as { headers?: Record<string, string> })?.headers;
    if (status < 500 && headers) for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
    res.status(status).json(body);
  });

  return app;
}

// ----------------------------------------------------------------- helpers ----

function toHttpError(err: unknown): { status: number; body: { error: string; code?: string; candidates?: string[] } } {
  if (err instanceof ChainAmbiguousError) return { status: 409, body: { error: `several files fit the ${err.direction} version; pick one by hand`, code: "ambiguous", candidates: err.candidates } };
  if (err instanceof ChainOutsideError) return { status: 403, body: { error: err.message, code: "outside_root" } };
  if (err instanceof HttpError) return { status: err.status, body: err.code ? { error: err.message, code: err.code } : { error: err.message } };
  if (err instanceof StoreError) {
    const status = err.code === "not_found" ? 404 : err.code === "conflict" ? 409 : 400;
    return { status, body: { error: err.message, code: err.code } };
  }
  if (err instanceof VideoChangedError) return { status: 409, body: { error: err.message, code: "video_changed" } };
  if (err instanceof InvalidVideoError) return { status: 400, body: { error: err.message, code: "invalid" } };
  if (err instanceof ZodError) {
    const issue = err.issues[0];
    return { status: 400, body: { error: `${issue.path.join(".") || "body"}: ${issue.message}`, code: "invalid" } };
  }
  const fsError = err as NodeJS.ErrnoException;
  if (fsError?.code === "ENOENT" && fsError.path) return { status: 400, body: { error: `file not found: ${fsError.path}`, code: "invalid" } };
  const bodyParserError = err as { status?: number; type?: string; message?: string };
  // errors from express/send carry a 4xx status (416 range not satisfiable, 412, 404...)
  if (bodyParserError?.status && bodyParserError.status >= 400 && bodyParserError.status < 500) {
    return { status: bodyParserError.status, body: { error: bodyParserError.message ?? "bad request" } };
  }
  return { status: 500, body: { error: "internal error" } };
}

const ABSOLUTE_PATH = /(?:[A-Za-z]:)?[\\/](?:[^\s'"`\\/]+[\\/])+[^\s'"`]*/g;

/** Error messages for remote peers: absolute paths of this machine become `<path>`. */
export function redactPaths(message: string): string {
  return message.replace(ABSOLUTE_PATH, "<path>");
}

function decodeSnapshot(dataUrl: string | null | undefined): Buffer | null {
  if (dataUrl == null || dataUrl === "") return null;
  if (typeof dataUrl !== "string" || !DATA_URL.test(dataUrl)) {
    throw new HttpError(400, "snapshotDataUrl must be a data:image/jpeg;base64 URL");
  }
  const b64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(b64) || b64.length % 4 === 1) throw new HttpError(400, "snapshotDataUrl is not valid base64");
  return assertJpeg(Buffer.from(b64, "base64"));
}

function assertJpeg(buf: Buffer): Buffer {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) throw new HttpError(400, "snapshot is not a JPEG image");
  return buf;
}

/** Reject anchors that cannot exist in the video: times past the end, regions outside the frame. */
function assertAnchorFits(anchor: NewComment["anchor"], duration: number | null | undefined): void {
  const t = anchor.time;
  if (t && duration != null && duration > 0) {
    const limit = duration + 0.5;
    if (t.start > limit || (t.end != null && t.end > limit)) {
      throw new HttpError(400, `anchor time ${t.end != null ? Math.max(t.start, t.end) : t.start}s is past the end of the video (${duration.toFixed(2)}s)`);
    }
  }
  const r = anchor.region;
  if (r && r.shape === "rect" && (r.x + r.w > 1.0001 || r.y + r.h > 1.0001)) {
    throw new HttpError(400, "region extends outside the frame (x+w and y+h must be <= 1)");
  }
}

/** The target must exist in the review's frozen script (or, without one, in the auto-script the UI derives). */
async function assertTargetExists(reviewDir: string, target: ScriptTarget): Promise<void> {
  const script = (await readScript(reviewDir)) ?? deriveAutoScript(await readTimeline(reviewDir));
  if (!script) throw new HttpError(400, "this review has no script, so a script target cannot be used", "invalid_target");
  const problem = validateTarget(script, target);
  if (problem) throw new HttpError(400, problem, "invalid_target");
}

async function sendRegisteredFile(res: Response, file: string): Promise<void> {
  if (!(await exists(file))) throw new HttpError(404, "file not found");
  await new Promise<void>((resolve, reject) => {
    // Range requests, ETag and content types are handled by express/send; dotfiles allowed (project dirs may start with '.')
    const cacheControl = String(res.getHeader("Cache-Control") ?? "no-cache"); // share mode sets no-store for remotes
    res.sendFile(file, { dotfiles: "allow", headers: { "Cache-Control": cacheControl } }, (err) => {
      if (err && !res.headersSent) reject(err);
      else resolve();
    });
  });
}

async function chainLink(entry: RegistryEntry, direction: "next" | "previous"): Promise<{ name: string; url: string } | null> {
  try {
    const found = await resolveChainVideo(entry.reviewDir, direction);
    return found ? { name: path.basename(found.abs), url: `/media/${entry.rid}/${direction}` } : null;
  } catch {
    return null; // ambiguous or outside the project: the media route answers with the reason
  }
}

/** Sibling versions of the video (`<base>_v<N>.<ext>` in the same directory), oldest first. */
async function listVersions(entry: RegistryEntry, registry: Registry): Promise<ReviewBundle["versions"]> {
  const dir = path.dirname(entry.videoPath);
  const currentName = path.basename(entry.videoPath);
  const currentStem = path.basename(currentName, path.extname(currentName));
  const base = splitVersion(currentStem)?.base ?? currentStem;
  const names = await fs.readdir(dir).catch(() => [] as string[]);
  const found = names
    .map((name) => ({ name, stem: path.basename(name, path.extname(name)), ext: path.extname(name).toLowerCase() }))
    .filter((f) => (VIDEO_EXTENSIONS as readonly string[]).includes(f.ext))
    .map((f) => ({ ...f, n: f.stem === base ? 0 : splitVersion(f.stem)?.base === base ? splitVersion(f.stem)!.n : -1 }))
    .filter((f) => f.n >= 0 || f.name === currentName)
    .sort((a, b) => a.n - b.n || a.name.localeCompare(b.name));
  return found.map((f) => ({
    name: f.name,
    rid: registry.byVideo(path.join(dir, f.name))?.rid ?? null,
    isCurrent: f.name === currentName,
  }));
}
