/**
 * EP-010 (BL-148): `GET /api/board`, the videos of every project for the dashboard (contract and rules in core/board.ts).
 * Answered from the disk, without waiting for a provider; only what is past its date is asked about, in the background
 * (`Publisher.confirmDue`). Owner and local client only; a reviewer gets 403.
 */
import { promises as fsp } from "node:fs";
import path from "node:path";
import type { Express } from "express";
import { legacyVersionOf, unifyTags, type BoardMetric, type BoardPiece, type BoardProject, type BoardPublication, type BoardResponse, type DiscoveredProject, type PieceSummary, type PieceTags, type ProjectDetail, type PublicationView } from "../core/index.js";
import { can } from "./capabilities.js";
import { pool, principalOf, sendError, type ProjectIndex } from "./projects.js";
import { readTags } from "./tags.js";
import type { ProjectRef, Publisher } from "./publish/publisher.js";

/** What is already known about every published post of these projects; it must not ask a provider. */
export type BoardMetricsSource = (projects: ProjectRef[]) => Promise<BoardMetric[]>;

interface BoardOptions {
  index: ProjectIndex | null;
  detailOf: (abs: string, dp: DiscoveredProject) => Promise<ProjectDetail>;
  publisher: Publisher;
  /** BL-150: undefined = no metrics */
  metrics?: BoardMetricsSource;
}

const nameOf = (rel: string) => path.posix.basename(rel);

function publicationOf(p: PublicationView, final: { sha256?: string; from: string } | null): BoardPublication {
  return {
    id: p.id,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    when: p.when,
    version: legacyVersionOf(nameOf(p.video.from)),
    current: !!final && (final.sha256 ? final.sha256 === p.video.sha256 : nameOf(final.from) === nameOf(p.video.from)),
    foreign: p.foreign,
    ...(p.confirming ? { confirming: p.confirming } : {}),
    targets: p.targets.map((t) => ({ network: t.network, accountName: t.accountName, state: t.state, url: t.url, error: t.error?.message ?? null })),
  };
}

function pieceOf(project: string, p: PieceSummary, publications: PublicationView[], tags: PieceTags): BoardPiece | null {
  const video = p.artifacts.find((a) => a.artifact === "video");
  const state = video?.finalState ?? null;
  if (!state && !publications.length) return null;
  const covers = (p.assets ?? []).filter((a) => a.artifact !== "post");
  const cover = covers.find((a) => a.thumb && !a.thumb.option)?.thumb ?? null;
  const files = [...(video?.current ?? []), ...(video?.previous ?? [])];
  const file = files.find((f) => f.path === state?.source) ?? files[0];
  return {
    project,
    id: p.id,
    ...(p.platforms ? { platforms: p.platforms } : {}),
    thumb: cover ? { file: cover.file, at: cover.mtimeMs } : file ? { file: file.path, at: file.mtime ? Date.parse(file.mtime) : 0 } : null,
    final: state && !state.reopened ? { version: state.version, at: state.approvedAt } : null,
    reopened: !!state?.reopened,
    cover: covers[0]?.decision ?? null,
    text: p.assets?.find((a) => a.artifact === "post")?.decision ?? "none",
    tags,
    publications: publications.map((x) => publicationOf(x, video?.final ?? null)),
  };
}

export function mountBoardRoute(app: Express, { index, detailOf, publisher, metrics }: BoardOptions): void {
  const read = async (rootReal: string, dp: DiscoveredProject): Promise<{ project: BoardProject; pieces: BoardPiece[] }> => {
    const abs = path.join(rootReal, ...dp.path.split("/"));
    const project: BoardProject = { path: dp.path, name: dp.name, pieces: [], inReview: 0, problem: null };
    let detail: ProjectDetail;
    try {
      detail = await detailOf(abs, dp);
    } catch {
      return { project: { ...project, problem: "project" }, pieces: [] }; // one project never takes the others down
    }
    const [published, tags] = await Promise.all([publisher.project({ abs, dp }).then((p) => publisher.confirmDue({ abs, dp }, p)).catch(() => null), readTags(abs, dp)]);
    if (tags.unreadable) project.tagsUnreadable = true;
    if (!published || published.unreadable.length) project.problem = "publications";
    project.pieces = detail.pieces.map((p) => ({ id: p.id, ...(p.label ? { label: p.label } : {}) }));
    project.inReview = detail.pieces.filter((p) => {
      const video = p.artifacts.find((a) => a.artifact === "video");
      return !!video?.current.length && (!video.finalState || !!video.finalState.reopened);
    }).length;
    const byPiece = new Map<string, PublicationView[]>();
    for (const x of published?.publications ?? []) byPiece.set(x.piece, [...(byPiece.get(x.piece) ?? []), x]);
    const known = new Set(detail.pieces.map((p) => p.id));
    // published once, and its files are gone: it is still history
    const gone = [...byPiece.keys()].filter((id) => !known.has(id)).map((id): PieceSummary => ({ id, format: "reel", declared: false, artifacts: [], assets: [] }));
    project.pieces.push(...gone.map(({ id }) => ({ id })));
    return { project, pieces: [...detail.pieces, ...gone].map((p) => pieceOf(dp.path, p, byPiece.get(p.id) ?? [], tags.of(p.id))).filter((p) => p !== null) };
  };

  app.get("/api/board", (req, res, next) => {
    void (async () => {
      res.setHeader("Cache-Control", "no-store");
      if (!can(principalOf(req, res), "publish.social")) return sendError(res, 403, "forbidden", "not available for this access");
      if (!index) return void res.json({ root: { configured: false }, truncated: false, projects: [], pieces: [], tagValues: { topic: [], format: [], style: [] }, metrics: null } satisfies BoardResponse);
      const found = await index.get();
      const rootReal = await fsp.realpath(index.root).catch(() => index.root);
      const [all, known] = await Promise.all([
        pool(found.projects, 8, (dp) => read(rootReal, dp)),
        // without them the videos still show
        metrics?.(found.projects.map((dp) => ({ abs: path.join(rootReal, ...dp.path.split("/")), dp }))).catch(() => null) ?? null,
      ]);
      const pieces = all.flatMap((x) => x.pieces);
      const { tags, values } = unifyTags(pieces.map((p) => p.tags));
      res.json({
        root: { configured: true, error: found.rootError },
        truncated: found.truncated,
        projects: all.map((x) => x.project).sort((a, b) => a.name.localeCompare(b.name)),
        pieces: pieces.map((p, i) => ({ ...p, tags: tags[i] })),
        tagValues: values,
        metrics: known && known.map(({ project, piece, publication, network, at, publishedAt, numbers }) => ({ project, piece, publication, network, at, publishedAt, numbers })),
      } satisfies BoardResponse);
    })().catch(next);
  });
}
