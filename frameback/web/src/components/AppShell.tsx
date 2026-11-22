/**
 * The project frame (EP-006 N4): router for `/` and `/p/<path>/<section>/…`, left rail or bottom bar, and the
 * sections. The review view itself is NOT changed: it is rendered by `renderReview` inside the frame.
 */
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { ProjectDetail, ProjectSummary, ProjectsResponse } from "@core/api";
import { api } from "../api/client";
import { usePhoneLayout } from "../hooks/usePhoneLayout";
import { navMode, type NavMode } from "../lib/layout";
import { HOME, formatRoute, navigate, onLinkClick, parseRoute, projectCandidates, useLocation, type Route, type Section } from "../lib/routes";
import { FolderIcon, HomeIcon, PublishNavIcon, ReviewNavIcon } from "./icons";
import { NavRail } from "./NavRail";
import { SectionBar } from "./SectionBar";
import { FilesView } from "./FilesView";
import { AdoptDialog } from "./AdoptDialog";

export interface NavItem {
  id: "home" | Section;
  label: string;
  href: string;
  icon: ComponentType;
  current: boolean;
  /** a dot: something waits in this section */
  pending?: boolean;
}

/** What the TopBar needs from the frame (crumb, back link, sections in the `⋯` menu). */
export interface FrameContext {
  mode: NavMode;
  homeHref: string;
  project: ProjectSummary | null;
  piece: string | null;
  pieces: { id: string; label: string; href: string }[];
  items: NavItem[];
}
const Ctx = createContext<FrameContext | null>(null);
/** null outside the frame (reviewer, bare `frameback open`): the TopBar then renders exactly as before. */
export const useFrame = () => useContext(Ctx);

// ------------------------------------------------------------------ helpers ----

const pieceOfFile = (d: ProjectDetail, file: string) =>
  d.pieces.find((p) => p.artifacts.some((a) => a.artifact === "video" && [...a.current, ...a.previous].some((f) => f.path === file)))?.id ?? null;

/** Pieces that have a video (current or previous) to review. */
function reviewablePieces(d: ProjectDetail | null) {
  return (d?.pieces ?? []).filter((p) => p.artifacts.some((a) => a.artifact === "video" && (a.current.length > 0 || a.previous.length > 0)));
}

/** The project that holds the review `rid` (and its piece), or null when it is a loose review. */
async function findRidProject(rid: string, data: ProjectsResponse): Promise<{ project: string; piece: string | null } | null> {
  if (data.otherReviews.some((r) => r.rid === rid)) return null;
  const list = data.projects;
  for (let i = 0; i < list.length; i += 8) {
    const details = await Promise.all(list.slice(i, i + 8).map((p) => api.project(p.path).catch(() => null)));
    for (const [k, d] of details.entries()) {
      const r = d?.reviews.find((x) => x.rid === rid);
      if (d && r) return { project: list[i + k].path, piece: pieceOfFile(d, r.file) };
    }
  }
  return null;
}

function useProjectDetail(path: string | null) {
  const [state, setState] = useState<{ path: string; detail: ProjectDetail | null; error: string | null } | null>(null);
  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    api.project(path).then(
      (detail) => { if (!cancelled) setState({ path, detail, error: null }); },
      (e: Error) => { if (!cancelled) setState({ path, detail: null, error: e.message }); },
    );
    return () => { cancelled = true; };
  }, [path]);
  return state && state.path === path ? state : null;
}

// ---------------------------------------------------------------- the frame ----

interface FramedAppProps {
  data: ProjectsResponse;
  /** the review view, unchanged (App.tsx) */
  renderReview: (rid: string) => ReactNode;
  splash: (title: string, text?: string) => ReactNode;
}

export function FramedApp({ data, renderReview, splash }: FramedAppProps) {
  const loc = useLocation();
  const url = useMemo(() => new URL(loc, location.origin), [loc]);
  const rid = url.searchParams.get("r");
  const [extra, setExtra] = useState<string[]>([]);
  const [checked, setChecked] = useState<string | null>(null);
  const known = useMemo(() => new Set([...data.projects.map((p) => p.path), ...extra]), [data.projects, extra]);
  const route = parseRoute(url.pathname, (p) => known.has(p));

  // A project the page of the list did not hold (the index paginates): ask the server before saying "not found".
  const needsLookup = route.kind === "error" && route.reason === "no-project" && checked !== url.pathname;
  useEffect(() => {
    if (!needsLookup) return;
    let cancelled = false;
    void (async () => {
      for (const cand of projectCandidates(url.pathname)) {
        const d = await api.project(cand).catch(() => null);
        if (cancelled) return;
        if (d) { setExtra((x) => [...x, d.project.path]); break; }
      }
      if (!cancelled) setChecked(url.pathname);
    })();
    return () => { cancelled = true; };
  }, [needsLookup, url.pathname]);

  // Old link `/?r=<rid>`: a video inside a project lands on its project route; a loose one opens as always.
  const compat = route.kind === "home" && !!rid;
  const [compatResult, setCompatResult] = useState<{ rid: string; found: { project: string; piece: string | null } | null } | null>(null);
  useEffect(() => {
    if (!compat || !rid) return;
    let cancelled = false;
    void findRidProject(rid, data).then((found) => { if (!cancelled) setCompatResult({ rid, found }); });
    return () => { cancelled = true; };
  }, [compat, rid, data]);
  const resolved = compat && compatResult?.rid === rid ? compatResult : null;
  useEffect(() => {
    if (resolved?.found) navigate(`${formatRoute(resolved.found.project, "review", resolved.found.piece ? [resolved.found.piece] : [])}?r=${encodeURIComponent(resolved.rid)}`, { replace: true });
  }, [resolved]);
  if (compat) {
    if (!resolved) return <>{splash("Loading…")}</>;
    if (!resolved.found) return <>{renderReview(rid!)}</>; // loose review: no project frame
    return <>{splash("Loading…")}</>;
  }
  if (needsLookup) return <>{splash("Loading…")}</>;

  return <ProjectFrame route={route} search={url.searchParams} data={data} renderReview={renderReview} />;
}

function ProjectFrame({ route, search, data, renderReview }: { route: Route; search: URLSearchParams; data: ProjectsResponse; renderReview: (rid: string) => ReactNode }) {
  const { landscape, w } = usePhoneLayout();
  const mode = navMode({ landscape, width: w });
  const projectPath = route.kind === "project" ? route.project : null;
  const detailState = useProjectDetail(projectPath);
  const detail = detailState?.detail ?? null;
  const summary = projectPath ? data.projects.find((p) => p.path === projectPath) ?? detail?.project ?? null : null;
  const rid = search.get("r");

  // the piece of the section: the URL's, or the one the review `rid` belongs to
  const urlPiece = route.kind === "project" && route.section !== "files" ? route.rest[0] ?? null : null;
  const ridPiece = detail && rid ? pieceOfFile(detail, detail.reviews.find((r) => r.rid === rid)?.file ?? "") : null;
  const piece = urlPiece ?? ridPiece;
  // Publish / Files / Projects forget the piece in the URL: remember the last one per project so "Review" comes back to it
  const lastPiece = useRef(new Map<string, string>());
  if (projectPath && piece) lastPiece.current.set(projectPath, piece);
  const navPiece = piece ?? (projectPath ? lastPiece.current.get(projectPath) ?? null : null);

  const items: NavItem[] = useMemo(() => {
    const out: NavItem[] = [{ id: "home", label: "Projects", href: HOME, icon: HomeIcon, current: route.kind === "home" }];
    if (projectPath) {
      const secs: [Section, string, ComponentType][] = [["review", "Review", ReviewNavIcon], ["publish", "Publish", PublishNavIcon], ["files", "Files", FolderIcon]];
      for (const [id, label, icon] of secs) {
        out.push({
          id, label, icon,
          href: formatRoute(projectPath, id, id !== "files" && navPiece ? [navPiece] : []),
          current: route.kind === "project" && route.section === id,
          pending: id === "review" && (summary?.openComments ?? 0) > 0,
        });
      }
    }
    return out;
  }, [route, projectPath, navPiece, summary?.openComments]);

  const pieces = useMemo(
    () => reviewablePieces(detail).map((p) => ({ id: p.id, label: p.label ?? p.id, href: formatRoute(projectPath ?? "", "review", [p.id]) })),
    [detail, projectPath],
  );
  const ctx: FrameContext = { mode, homeHref: HOME, project: summary, piece, pieces, items };

  // g p → Projects, g 1/2/3 → Review / Publish / Files. Capture phase so the `1/2/3` of the layout never also fires.
  const itemsRef = useRef(items);
  itemsRef.current = items;
  useEffect(() => {
    let armed = 0;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (document.querySelector('[aria-modal="true"]')) { armed = 0; return; }
      const t = e.target as HTMLElement | null;
      if (t?.matches?.("input, textarea, select, [contenteditable='true']")) { armed = 0; return; }
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (armed && Date.now() - armed < 1500) {
        armed = 0;
        const to = key === "p" ? HOME : (["1", "2", "3"].indexOf(key) >= 0 ? itemsRef.current.find((i) => i.id === (["review", "publish", "files"] as const)[Number(key) - 1])?.href : undefined);
        if (key === "p" || "123".includes(key)) {
          e.preventDefault();
          e.stopPropagation();
          if (to) navigate(to);
        }
        return;
      }
      armed = key === "g" && !e.shiftKey ? Date.now() : 0;
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  // focus the section's h1 when the section changes (not on first load)
  const h1 = useRef<HTMLHeadingElement>(null);
  const sectionKey = route.kind === "project" ? `${route.project}|${route.section}` : route.kind;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    h1.current?.focus({ preventScroll: true });
  }, [sectionKey]);

  const title =
    route.kind === "home" ? "Projects"
    : route.kind === "error" ? "Not found"
    : `${summary?.name ?? route.project} · ${route.section === "review" ? "Review" : route.section === "publish" ? "Publish" : "Files"}`;

  let body: ReactNode;
  if (route.kind === "home") body = <HomePage data={data} />;
  else if (route.kind === "error") {
    body = (
      <NotFound
        title={route.reason === "unknown-section" ? "That section does not exist" : route.reason === "no-project" ? "Project not found" : "Page not found"}
        text={route.reason === "unknown-section" ? `“${route.section}” is not a section of this project.` : route.reason === "no-project" ? `There is no project at “${route.project}”.` : undefined}
      />
    );
  } else if (route.section === "review") {
    body = <ReviewSection project={route.project} piece={urlPiece} rid={rid} v={search.get("v")} detail={detail} loadError={detailState?.error ?? null} renderReview={renderReview} />;
  } else if (route.section === "files") {
    // BL-048: the Files section; the sub-path after /files/ is the folder (the reviewer never gets the frame)
    const project = route.project;
    body = (
      <FilesView
        projectPath={project}
        dir={route.rest.join("/")}
        onDirChange={(d) => navigate(formatRoute(project, "files", d ? d.split("/") : []))}
        onBack={mode === "bottom" ? () => navigate(HOME) : undefined}
      />
    );
  } else {
    body = (
      <div className="page">
        <h2>Publish</h2>
        <p className="muted">Covers and text for this project will be prepared here. Coming soon.</p>
      </div>
    );
  }

  const showBar = mode === "bottom" && route.kind === "project";
  const showRail = mode === "rail-wide" || mode === "rail-narrow";
  return (
    <Ctx.Provider value={ctx}>
      <div className="shell" data-nav={mode}>
        {showRail && <NavRail items={items} wide={mode === "rail-wide"} />}
        <div className="shell-main">
          <h1 className="sr-only" tabIndex={-1} ref={h1}>{title}</h1>
          {projectPath && detail?.project.template === "none" && <AdoptBar projectPath={projectPath} />}
          {body}
        </div>
        {showBar && <SectionBar items={items.filter((i) => i.id !== "home")} />}
      </div>
    </Ctx.Provider>
  );
}

// ----------------------------------------------------------------- sections ----

/** BL-053: a legacy project (no template) offers the adoption plan; the page reloads after a change. */
function AdoptBar({ projectPath }: { projectPath: string }) {
  const [open, setOpen] = useState(false);
  const changed = useRef(false);
  return (
    <div className="banner info adopt-bar">
      <span>This project does not use the folder template yet.</span>
      <button className="btn small" onClick={() => setOpen(true)}>Adopt template…</button>
      {open && (
        <AdoptDialog
          projectPath={projectPath}
          onChanged={() => { changed.current = true; }}
          onClose={() => { setOpen(false); if (changed.current) location.reload(); }}
        />
      )}
    </div>
  );
}

function NotFound({ title, text }: { title: string; text?: string }) {
  return (
    <div className="page">
      <h2>{title}</h2>
      {text && <p className="muted">{text}</p>}
      <p><a className="btn primary" href={HOME} onClick={(e) => onLinkClick(e, HOME)}>Back to Projects</a></p>
    </div>
  );
}

/** Inicio, minimal: the projects by recent activity. Search, activity and chips land with N5. */
function HomePage({ data }: { data: ProjectsResponse }) {
  const list = [...data.projects].sort((a, b) => (b.activityAt ?? "").localeCompare(a.activityAt ?? ""));
  return (
    <div className="page">
      <h2>Projects</h2>
      {list.length === 0 && <p className="muted">No projects found under the root yet.</p>}
      <ul className="project-list">
        {list.map((p) => {
          const href = formatRoute(p.path, "review");
          return (
            <li key={p.path}>
              <a href={href} onClick={(e) => onLinkClick(e, href)}>
                <strong>{p.name}</strong>
                <span className="muted">{p.path}{p.openComments ? ` · ${p.openComments} open` : ""}</span>
              </a>
            </li>
          );
        })}
      </ul>
      {data.otherReviews.length > 0 && (
        <>
          <h3>Other reviews</h3>
          <ul className="project-list">
            {data.otherReviews.map((r) => (
              <li key={r.rid}><a href={`/?r=${encodeURIComponent(r.rid)}`}><strong>{r.videoName}</strong><span className="muted">{r.state} · {r.counts.total} comments</span></a></li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

interface ReviewSectionProps {
  project: string;
  piece: string | null;
  rid: string | null;
  v: string | null;
  detail: ProjectDetail | null;
  loadError: string | null;
  renderReview: (rid: string) => ReactNode;
}

/** Review: the existing review view for `?r=`, or the review of the piece (opened on demand). */
function ReviewSection({ project, piece, rid, v, detail, loadError, renderReview }: ReviewSectionProps) {
  const [error, setError] = useState<string | null>(null);
  const wanted = useMemo(() => {
    if (!detail || rid) return null;
    const pieces = reviewablePieces(detail);
    const p = piece ? detail.pieces.find((x) => x.id === piece) : pieces[0];
    const video = p?.artifacts.find((a) => a.artifact === "video");
    if (!p || !video) return { piece: p?.id ?? piece, file: null as string | null };
    const all = [...video.current, ...video.previous];
    const file = (v ? all.find((f) => f.asset?.version === Number(v)) : null) ?? video.current[0] ?? video.previous[0];
    return { piece: p.id, file: file?.path ?? null };
  }, [detail, rid, piece, v]);

  useEffect(() => {
    if (!detail || !wanted?.file) return;
    const file = wanted.file;
    let cancelled = false;
    void (async () => {
      try {
        const known = detail.reviews.find((r) => r.file === file)?.rid;
        const id = known ?? (await api.openReview({ path: project, file })).rid;
        if (!cancelled) navigate(`${formatRoute(project, "review", wanted.piece ? [wanted.piece] : [])}?r=${encodeURIComponent(id)}`, { replace: true });
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => { cancelled = true; };
  }, [detail, wanted, project]);

  // the URL names a review but not its piece (or a stale one): make the URL canonical
  useEffect(() => {
    if (!detail || !rid || piece) return;
    const file = detail.reviews.find((r) => r.rid === rid)?.file;
    const p = file ? pieceOfFile(detail, file) : null;
    if (p) navigate(`${formatRoute(project, "review", [p])}?r=${encodeURIComponent(rid)}`, { replace: true });
  }, [detail, rid, piece, project]);

  if (rid) return <div className="review-slot" key={rid}>{renderReview(rid)}</div>;
  if (loadError) return <NotFound title="Cannot load this project" text={loadError} />;
  if (error) return <NotFound title="Cannot open this video" text={error} />;
  if (!detail) return <div className="page"><p className="muted">Loading…</p></div>;
  if (wanted && !wanted.file) return <div className="page"><h2>Review</h2><p className="muted">{piece && !wanted.piece ? `There is no piece “${piece}” in this project.` : "There is no video to review in this project yet."}</p></div>;
  return <div className="page"><p className="muted">Opening the review…</p></div>;
}
