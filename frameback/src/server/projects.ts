/**
 * Projects over HTTP (EP-006 N2): the project index of a root (`frameback serve --root`), `GET /api/projects`,
 * `GET /api/project` and `POST /api/project/open-review`. The contract (manifest, naming, classification, confinement,
 * discovery) lives in core/project.ts and is only used here; capabilities in capabilities.ts.
 *
 * Every path that arrives is relative and goes through `safeResolve`; nothing in a response is absolute.
 */
import fsp from "node:fs/promises";
import path from "node:path";
import express, { type Express, type Request, type RequestHandler, type Response } from "express";
import { z } from "zod";
import {
  ARTIFACT_KEYS,
  DEFAULT_LAYOUT,
  classify,
  mediaKindOf,
  nodeDiscoverFs,
  discover,
  safeResolve,
  checkRelPath,
  readReview,
  listComments,
  EVENTS_FILE,
  REVIEW_DIR_NAME,
  type ArtifactKey,
  type AssetClass,
  type Classification,
  type DirEntryLike,
  type DiscoverFs,
  type DiscoveredProject,
  type DiscoverResult,
  type FileEntry,
  type FinalPointer,
  type OpenReviewResponse,
  type PieceSummary,
  type ProjectDetail,
  type ProjectLayout,
  type ProjectReviewInfo,
  type ProjectSummary,
  type ProjectsResponse,
  type ReviewSummary,
  type ArtifactState,
} from "../core/index.js";
import { can } from "./capabilities.js";
import type { Principal } from "./capabilities.js";
import { VIDEO_EXTENSIONS } from "./prepare.js";
import type { Registry, RegistryEntry } from "./registry.js";
import { isTrustedLocal } from "./share.js";

/** Projects per page of `GET /api/projects`. */
export const PROJECTS_PAGE = 200;

// ------------------------------------------------------------------ index ----

/**
 * In-memory index of the projects under a root. It is a cache, never the truth: the discovery result is reused while
 * every directory the walk read (and the manifests / deliveries / final folders it stat'ed) keeps its mtime; any
 * change re-runs the walk. Activity is not cached (see `scanProject`): it is recomputed per call.
 */
export class ProjectIndex {
  private cached: { result: DiscoverResult; sig: Map<string, number | null> } | null = null;
  private inflight: Promise<DiscoverResult> | null = null;

  constructor(readonly root: string) {}

  /** The discovery result; re-walks only when a directory it depends on changed. */
  async get(): Promise<DiscoverResult> {
    if (this.cached && (await sigValid(this.cached.sig))) return this.cached.result;
    if (this.inflight) return this.inflight;
    const run = (async () => {
      const sig = new Map<string, number | null>();
      const result = await discover(this.root, { fs: recordingFs(sig) });
      // a root that cannot be read, or a partial walk, is never reused: the next call tries again
      this.cached = result.rootError || result.truncated ? null : { result, sig };
      return result;
    })();
    this.inflight = run;
    try {
      return await run;
    } finally {
      this.inflight = null;
    }
  }

  /** The indexed project whose path is exactly `rel` (no nested projects, so a prefix match is not needed). */
  async find(rel: string): Promise<DiscoveredProject | null> {
    return (await this.get()).projects.find((p) => p.path === rel) ?? null;
  }
}

async function sigValid(sig: Map<string, number | null>): Promise<boolean> {
  const entries = [...sig];
  for (let i = 0; i < entries.length; i += 64) {
    const ok = await Promise.all(
      entries.slice(i, i + 64).map(async ([p, mtime]) => {
        try {
          return (await fsp.lstat(p)).mtimeMs === mtime;
        } catch {
          return mtime === null;
        }
      }),
    );
    if (ok.includes(false)) return false;
  }
  return true;
}

/** The node fs of `discover`, noting the mtime of every directory read and path stat'ed (taken before the read). */
function recordingFs(sig: Map<string, number | null>): DiscoverFs {
  const note = async (p: string) => {
    try {
      sig.set(p, (await fsp.lstat(p)).mtimeMs);
    } catch {
      sig.set(p, null);
    }
  };
  return {
    async readdir(dir) {
      await note(dir);
      return nodeDiscoverFs.readdir(dir);
    },
    async lstat(p) {
      await note(p);
      return nodeDiscoverFs.lstat(p);
    },
    readFile: (p) => nodeDiscoverFs.readFile(p),
  };
}

// ------------------------------------------------------------------- scan ----

interface ScanFile {
  /** relative to the project */
  rel: string;
  name: string;
  type: "file" | "dir";
  size: number | null;
  mtimeMs: number;
  cls: Classification;
}

interface ReviewDir {
  /** the video this review belongs to, relative to the project */
  videoRel: string;
  /** absolute, already checked to stay inside the project */
  abs: string;
}

interface ProjectScan {
  files: ScanFile[];
  /** max mtime: manifest, deliveries, final, their files and the `events.ndjson` of the project's reviews */
  activityMs: number | null;
}

/** Absolute path of a project sub-directory, or null when it is missing, not a directory or leaves the project. */
async function safeDir(projectAbs: string, rel: string): Promise<string | null> {
  const r = await safeResolve(projectAbs, rel);
  if (!r.ok) return null;
  try {
    return (await fsp.stat(r.abs)).isDirectory() ? r.abs : null;
  } catch {
    return null;
  }
}

function layoutDirs(layout: ProjectLayout): Set<string> {
  return new Set(Object.values(layout));
}

/** The showcase folders (deliveries, previous, final), classified. Symlinks and dot entries are never listed. */
async function scanShowcase(projectAbs: string, dp: DiscoveredProject): Promise<ScanFile[]> {
  const layout = dp.layout;
  const reserved = layoutDirs(layout);
  const out: ScanFile[] = [];
  for (const dirRel of new Set([layout.deliveries, layout.previous, layout.final])) {
    const abs = await safeDir(projectAbs, dirRel);
    if (!abs) continue;
    let entries: DirEntryLike[];
    try {
      entries = await nodeDiscoverFs.readdir(abs);
    } catch {
      continue;
    }
    await Promise.all(
      entries.map(async (e) => {
        if (e.name.startsWith(".") || e.isSymbolicLink()) return;
        const rel = `${dirRel}/${e.name}`;
        if (reserved.has(rel)) return; // `entregas/anteriores` inside `entregas`
        if (!e.isFile() && !e.isDirectory()) return;
        try {
          const st = await nodeDiscoverFs.lstat(path.join(abs, e.name));
          const cls = classify(rel, { layout, template: dp.template });
          if (cls.class === "hidden") return;
          out.push({ rel, name: e.name, type: e.isDirectory() ? "dir" : "file", size: e.isFile() ? st.size : null, mtimeMs: st.mtimeMs, cls });
        } catch {
          /* vanished */
        }
      }),
    );
  }
  return out.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
}

/** Directories `<where>/review/<stem>/` next to the videos of a project (EP-006 §3), each confined to the project. */
async function findReviewDirs(projectAbs: string, layout: ProjectLayout): Promise<{ stemDir: string; parentRel: string; stem: string; abs: string }[]> {
  const out: { stemDir: string; parentRel: string; stem: string; abs: string }[] = [];
  for (const parentRel of new Set([layout.deliveries, layout.previous, layout.workshop, ""])) {
    const base = parentRel ? `${parentRel}/${REVIEW_DIR_NAME}` : REVIEW_DIR_NAME;
    const abs = await safeDir(projectAbs, base);
    if (!abs) continue;
    let entries: DirEntryLike[];
    try {
      entries = await nodeDiscoverFs.readdir(abs);
    } catch {
      continue;
    }
    for (const e of entries) {
      if (!e.isDirectory() || e.isSymbolicLink() || e.name.startsWith(".")) continue;
      const d = await safeDir(projectAbs, `${base}/${e.name}`);
      if (d) out.push({ stemDir: `${base}/${e.name}`, parentRel, stem: e.name, abs: d });
    }
  }
  return out;
}

async function mtimeOf(file: string): Promise<number | null> {
  try {
    return (await fsp.lstat(file)).mtimeMs;
  } catch {
    return null;
  }
}

/** Fresh scan of a project: classified showcase files and activity (never cached, so touching a file shows up). */
async function scanProject(projectAbs: string, dp: DiscoveredProject): Promise<ProjectScan & { reviewDirs: Awaited<ReturnType<typeof findReviewDirs>> }> {
  const [files, reviewDirs] = await Promise.all([scanShowcase(projectAbs, dp), findReviewDirs(projectAbs, dp.layout)]);
  const times: number[] = [];
  if (dp.activityMs != null) times.push(dp.activityMs);
  const manifest = dp.manifestFile ? await mtimeOf(path.join(projectAbs, dp.manifestFile)) : null;
  if (manifest != null) times.push(manifest);
  for (const d of new Set([dp.layout.deliveries, dp.layout.previous, dp.layout.final])) {
    const m = await mtimeOf(path.join(projectAbs, ...d.split("/")));
    if (m != null) times.push(m);
  }
  for (const f of files) times.push(f.mtimeMs);
  for (const r of reviewDirs) {
    const m = await mtimeOf(path.join(r.abs, EVENTS_FILE));
    if (m != null) times.push(m);
  }
  return { files, reviewDirs, activityMs: times.length ? Math.max(...times) : null };
}

// ------------------------------------------------------------------ views ----

interface ReviewFacts {
  total: number;
  open: number;
  state: ReviewInfoState;
}
type ReviewInfoState = ProjectReviewInfo["state"];

/** Comment counts per review, reused while `events.ndjson` keeps its mtime and size. */
class ReviewFactsCache {
  private readonly map = new Map<string, { sig: string; facts: ReviewFacts | null }>();

  async get(reviewDir: string): Promise<ReviewFacts | null> {
    let sig = "none";
    try {
      const st = await fsp.lstat(path.join(reviewDir, EVENTS_FILE));
      sig = `${st.mtimeMs}:${st.size}`;
    } catch {
      /* no events yet */
    }
    const hit = this.map.get(reviewDir);
    if (hit && hit.sig === sig) return hit.facts;
    let facts: ReviewFacts | null = null;
    try {
      const [review, comments] = await Promise.all([readReview(reviewDir), listComments(reviewDir)]);
      facts = { state: review.state, total: comments.length, open: comments.filter((c) => c.human.status === "open" || c.human.status === "reopened").length };
    } catch {
      facts = null;
    }
    this.map.set(reviewDir, { sig, facts });
    return facts;
  }
}

const iso = (ms: number | null): string | null => (ms == null ? null : new Date(ms).toISOString());

function reviewDirOfVideo(dirs: Awaited<ReturnType<typeof findReviewDirs>>, videoRel: string): string | null {
  const dir = videoRel.includes("/") ? videoRel.slice(0, videoRel.lastIndexOf("/")) : "";
  const name = videoRel.slice(videoRel.lastIndexOf("/") + 1);
  const stem = name.slice(0, name.length - path.extname(name).length);
  return dirs.find((r) => r.parentRel === dir && r.stem === stem)?.abs ?? null;
}

const isVideoAsset = (f: ScanFile) => f.type === "file" && f.cls.asset?.artifact === "video" && !f.cls.asset.sidecar && f.cls.asset.mediaKind === "video";

function mainPiece(dp: DiscoveredProject, files: ScanFile[]): string | null {
  const pieces = new Set(files.filter((f) => f.cls.class === "current" && isVideoAsset(f)).map((f) => f.cls.asset!.piece));
  if (!pieces.size) return null;
  for (const p of dp.manifest?.pieces ?? []) if (pieces.has(p.id)) return p.id;
  return [...pieces].sort()[0];
}

async function summarize(
  projectAbs: string,
  dp: DiscoveredProject,
  scan: Awaited<ReturnType<typeof scanProject>>,
  facts: ReviewFactsCache,
): Promise<ProjectSummary> {
  const main = mainPiece(dp, scan.files);
  const currentVideos = scan.files.filter((f) => f.cls.class === "current" && isVideoAsset(f));
  const versions = currentVideos.filter((f) => f.cls.asset!.piece === main).map((f) => f.cls.asset!.version ?? 0);
  let openComments = 0;
  for (const v of currentVideos) {
    const dir = reviewDirOfVideo(scan.reviewDirs, v.rel);
    if (dir) openComments += (await facts.get(dir))?.open ?? 0;
  }
  const manifestFinals = Object.values(dp.manifest?.finals ?? {}).some((f) => f && Object.keys(f).length > 0);
  const hasFinal = manifestFinals || scan.files.some((f) => f.cls.class === "final" && f.type === "file");
  void projectAbs;
  return {
    path: dp.path,
    name: dp.name,
    template: dp.template,
    manifest: dp.manifestFile === null ? "none" : dp.manifestError ? "invalid" : "ok",
    ...(dp.manifestError ? { manifestError: dp.manifestError } : {}),
    activityAt: iso(scan.activityMs),
    currentVersion: versions.length ? Math.max(...versions) : null,
    openComments,
    hasFinal,
    thumbUrl: null,
  };
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Runs `fn` over `items` with at most `limit` in flight. */
async function pool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

function toEntry(f: ScanFile, registry: Registry, projectAbs: string): FileEntry {
  const media = mediaKindOf(f.name);
  let rid: string | null | undefined;
  if (f.type === "file" && media === "video" && (f.cls.class === "current" || f.cls.class === "previous")) {
    rid = registry.byVideo(path.join(projectAbs, ...f.rel.split("/")))?.rid ?? null;
  }
  return {
    name: f.name,
    path: f.rel,
    type: f.type,
    size: f.size,
    mtime: iso(f.mtimeMs),
    class: f.cls.class,
    media: f.type === "dir" ? "other" : media,
    ...(f.cls.asset ? { asset: f.cls.asset } : {}),
    ...(f.cls.reason ? { reason: f.cls.reason } : {}),
    ...(rid !== undefined ? { rid } : {}),
  };
}

async function detail(
  projectAbs: string,
  dp: DiscoveredProject,
  registry: Registry,
  facts: ReviewFactsCache,
): Promise<ProjectDetail> {
  const scan = await scanProject(projectAbs, dp);
  const project = await summarize(projectAbs, dp, scan, facts);

  const pieceIds = new Map<string, { declared: boolean; label?: string; platforms?: string[]; format: PieceSummary["format"] }>();
  const formatOf = (id: string) => id.split("-")[0] as PieceSummary["format"];
  for (const p of dp.manifest?.pieces ?? []) pieceIds.set(p.id, { declared: true, label: p.label, platforms: p.platforms, format: formatOf(p.id) });

  type Bucket = { current: FileEntry[]; previous: FileEntry[]; final: FinalPointer | null };
  const buckets = new Map<string, Map<ArtifactKey, Bucket>>();
  const bucketOf = (piece: string, artifact: ArtifactKey): Bucket => {
    if (!pieceIds.has(piece)) pieceIds.set(piece, { declared: false, format: formatOf(piece) });
    let arts = buckets.get(piece);
    if (!arts) buckets.set(piece, (arts = new Map()));
    let b = arts.get(artifact);
    if (!b) arts.set(artifact, (b = { current: [], previous: [], final: null }));
    return b;
  };

  const unclassified: FileEntry[] = [];
  const finalsByKey = new Map<string, { entry: ScanFile }>();
  for (const f of scan.files) {
    const cls: AssetClass = f.cls.class;
    const asset = f.cls.asset;
    if (cls === "unclassified") {
      if (!asset?.sidecar) unclassified.push(toEntry(f, registry, projectAbs));
      continue;
    }
    if (!asset || asset.sidecar || f.type !== "file") continue;
    if (cls === "current") bucketOf(asset.piece, asset.artifact).current.push(toEntry(f, registry, projectAbs));
    else if (cls === "previous") bucketOf(asset.piece, asset.artifact).previous.push(toEntry(f, registry, projectAbs));
    else if (cls === "final") {
      bucketOf(asset.piece, asset.artifact);
      const key = `${asset.piece}/${asset.artifact}`;
      const prev = finalsByKey.get(key);
      if (!prev || prev.entry.mtimeMs < f.mtimeMs) finalsByKey.set(key, { entry: f });
    }
  }
  // versions newest first; then by variant
  const byVersion = (a: FileEntry, b: FileEntry) => (b.asset?.version ?? 0) - (a.asset?.version ?? 0) || (a.asset?.variant ?? "").localeCompare(b.asset?.variant ?? "");
  for (const arts of buckets.values()) for (const b of arts.values()) (b.current.sort(byVersion), b.previous.sort(byVersion));

  // final pointers: the manifest is authoritative; a `_final` file without a pointer still shows (from unknown)
  for (const [piece, finals] of Object.entries(dp.manifest?.finals ?? {})) {
    for (const [artifact, pointer] of Object.entries(finals ?? {})) if (pointer) bucketOf(piece, artifact as ArtifactKey).final = pointer as FinalPointer;
  }
  for (const [key, { entry }] of finalsByKey) {
    const [piece, artifact] = key.split("/") as [string, ArtifactKey];
    const b = bucketOf(piece, artifact);
    if (!b.final) b.final = { file: entry.rel, from: "", at: iso(entry.mtimeMs)! };
  }

  const order = [...pieceIds.keys()];
  const declared = (dp.manifest?.pieces ?? []).map((p) => p.id);
  order.sort((a, b) => {
    const ia = declared.indexOf(a);
    const ib = declared.indexOf(b);
    if (ia >= 0 || ib >= 0) return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib);
    return a < b ? -1 : a > b ? 1 : 0;
  });
  const pieces: PieceSummary[] = order.map((id) => {
    const meta = pieceIds.get(id)!;
    const arts = buckets.get(id) ?? new Map<ArtifactKey, Bucket>();
    const artifacts: ArtifactState[] = ARTIFACT_KEYS.filter((k) => arts.has(k)).map((k) => ({ artifact: k, ...arts.get(k)! }));
    return {
      id,
      format: meta.format,
      ...(meta.label ? { label: meta.label } : {}),
      ...(meta.platforms ? { platforms: meta.platforms } : {}),
      declared: meta.declared,
      artifacts,
    };
  });

  const reviews: ProjectReviewInfo[] = [];
  for (const f of scan.files) {
    if ((f.cls.class !== "current" && f.cls.class !== "previous") || !isVideoAsset(f)) continue;
    const dir = reviewDirOfVideo(scan.reviewDirs, f.rel);
    if (!dir) continue;
    const info = await facts.get(dir);
    if (!info) continue;
    reviews.push({
      file: f.rel,
      rid: registry.byVideo(path.join(projectAbs, ...f.rel.split("/")))?.rid ?? null,
      state: info.state,
      counts: { total: info.total, open: info.open },
    });
  }

  return { project, layout: dp.layout ?? DEFAULT_LAYOUT, manifest: dp.manifest, pieces, unclassified, reviews };
}

// ------------------------------------------------------------------ routes ----

export interface ProjectRoutesOptions {
  registry: Registry;
  /** projects root (`--root` / FRAMEBACK_ROOT); undefined = not configured */
  root?: string;
  /** the same summary the review routes use */
  summary: (e: RegistryEntry) => Promise<ReviewSummary>;
}

type ProjectErrorBody = { error: string; code: string };

export function sendError(res: Response, status: number, code: string, error: string): void {
  const body: ProjectErrorBody = { error, code };
  res.status(status).json(body);
}

/**
 * `path` of a request → the indexed project and its real directory, or an error response (returns null). Shared by the
 * project routes and the file routes (files.ts).
 */
export async function resolveProject(index: ProjectIndex | null, res: Response, rel: unknown): Promise<{ dp: DiscoveredProject; abs: string } | null> {
  if (!index) return void sendError(res, 404, "no_root", "no projects root is configured (start with `frameback serve --root <dir>`)"), null;
  if (typeof rel !== "string" || rel === "") return void sendError(res, 400, "invalid_path", "path is required"), null;
  const lex = checkRelPath(rel);
  if (!lex.ok) return void sendError(res, 400, "invalid_path", lex.reason), null;
  const r = await safeResolve(index.root, rel);
  if (!r.ok) {
    const code = r.code === "outside_root" ? "outside_root" : r.status === 404 ? "not_found" : "invalid_path";
    return void sendError(res, r.status, code, r.reason), null;
  }
  const dp = await index.find(lex.rel);
  if (!dp) return void sendError(res, 404, "not_found", "not a project"), null;
  return { dp, abs: r.abs };
}

/** Who is asking. N3 (principals) sets `res.locals.principal`; until then: loopback client = local, else reviewer. */
export function principalOf(req: Request, res: Response): Principal {
  const p = res.locals.principal as Principal | undefined;
  return p ?? (isTrustedLocal(req) ? "local" : "reviewer");
}

const OpenReviewBody = z.object({ path: z.string().min(1).max(4096), file: z.string().min(1).max(4096) });

/** Mounts the project routes on `app`. Must be called before the `/api` catch-all. */
export function mountProjectRoutes(app: Express, opts: ProjectRoutesOptions): { index: ProjectIndex | null } {
  const { registry } = opts;
  const index = opts.root ? new ProjectIndex(path.resolve(opts.root)) : null;
  const facts = new ReviewFactsCache();
  const guard =
    (action: "projects.read" | "review.open"): RequestHandler =>
    (req, res, next) => {
      res.setHeader("Cache-Control", "no-store");
      if (!can(principalOf(req, res), action)) return sendError(res, 403, "forbidden", "not available for this access");
      next();
    };
  const async_ =
    (fn: (req: Request, res: Response) => Promise<unknown>): RequestHandler =>
    (req, res, next) => {
      fn(req, res).catch(next);
    };

  const projectOf = (res: Response, rel: unknown) => resolveProject(index, res, rel);

  app.get(
    "/api/projects",
    guard("projects.read"),
    async_(async (req, res) => {
      const q = typeof req.query.q === "string" ? norm(req.query.q.trim()) : "";
      const cursorRaw = typeof req.query.cursor === "string" ? req.query.cursor : "0";
      if (!/^\d{1,7}$/.test(cursorRaw)) return sendError(res, 400, "invalid_path", "invalid cursor");
      const offset = Number(cursorRaw);

      let projects: ProjectSummary[] = [];
      let truncated = false;
      let rootError: string | null = null;
      let found: DiscoverResult | null = null;
      if (index) {
        found = await index.get();
        truncated = found.truncated;
        rootError = found.rootError;
        const matching = found.projects.filter((p) => !q || norm(p.name).includes(q) || norm(p.path).includes(q));
        const rootReal = await fsp.realpath(index.root).catch(() => index.root);
        const all = await pool(matching, 16, async (dp) => {
          const abs = path.join(rootReal, ...dp.path.split("/"));
          return summarize(abs, dp, await scanProject(abs, dp), facts);
        });
        all.sort((a, b) => (b.activityAt ?? "").localeCompare(a.activityAt ?? "") || (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
        projects = all;
      }
      const page = projects.slice(offset, offset + PROJECTS_PAGE);
      const next = offset + PROJECTS_PAGE < projects.length ? String(offset + PROJECTS_PAGE) : null;

      // registered reviews that are not inside any project
      const rootReal = index ? await fsp.realpath(index.root).catch(() => null) : null;
      const inProject = (videoPath: string): boolean => {
        if (!rootReal || !found) return false;
        const rel = path.relative(rootReal, videoPath);
        if (rel === "" || rel.startsWith("..") || path.isAbsolute(rel)) return false;
        const posix = rel.split(path.sep).join("/");
        return found.projects.some((p) => posix.startsWith(`${p.path}/`));
      };
      const other: ProjectsResponse["otherReviews"] = [];
      for (const e of registry.list()) {
        if (inProject(await fsp.realpath(e.videoPath).catch(() => e.videoPath))) continue;
        try {
          const { reviewDir: _dir, ...rest } = await opts.summary(e);
          other.push(rest);
        } catch {
          /* the review vanished */
        }
      }

      const body: ProjectsResponse = {
        root: index ? { configured: true, error: rootError } : { configured: false },
        projects: page,
        truncated,
        total: projects.length,
        cursor: next,
        otherReviews: other,
      };
      res.json(body);
    }),
  );

  app.get(
    "/api/project",
    guard("projects.read"),
    async_(async (req, res) => {
      const found = await projectOf(res, req.query.path);
      if (!found) return;
      res.json(await detail(found.abs, found.dp, registry, facts));
    }),
  );

  app.post(
    "/api/project/open-review",
    guard("review.open"),
    express.json({ limit: "64kb" }),
    async_(async (req, res) => {
      const body = OpenReviewBody.safeParse(req.body);
      if (!body.success) return sendError(res, 400, "invalid_path", `${body.error.issues[0]?.path.join(".") || "body"}: ${body.error.issues[0]?.message ?? "invalid"}`);
      const found = await projectOf(res, body.data.path);
      if (!found) return;
      const lex = checkRelPath(body.data.file);
      if (!lex.ok) return sendError(res, 400, "invalid_path", lex.reason);
      const file = await safeResolve(found.abs, body.data.file);
      if (!file.ok) {
        const code = file.code === "outside_root" ? "outside_root" : file.status === 404 ? "not_found" : "invalid_path";
        return sendError(res, file.status, code, file.reason);
      }
      // the registry takes only videos of the project that are current or previous versions (classified by name + folder)
      const cls = classify(lex.rel, { layout: found.dp.layout, template: found.dp.template });
      const asset = cls.asset;
      const ok =
        (cls.class === "current" || cls.class === "previous") &&
        !!asset &&
        !asset.sidecar &&
        asset.artifact === "video" &&
        !asset.final &&
        (VIDEO_EXTENSIONS as readonly string[]).includes(path.extname(lex.rel).toLowerCase());
      if (!ok) return sendError(res, 400, "invalid_path", "only a current or previous video of the project can be opened for review");
      const st = await fsp.stat(file.abs);
      if (!st.isFile()) return sendError(res, 400, "invalid_path", "not a file");
      const { entry, prepared } = await registry.register(file.abs);
      const { reviewDir: _dir, ...summary } = await opts.summary(entry);
      const out: OpenReviewResponse = { ...summary, carried: prepared.carried, warnings: prepared.warnings };
      res.json(out);
    }),
  );

  return { index };
}
