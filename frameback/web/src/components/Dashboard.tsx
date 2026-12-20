/**
 * EP-010: the dashboard. The videos of every project by what happens to them outside: what asks for a look, what is ready,
 * what has a date and what is out. Read only: it publishes nothing and opening it asks no provider. Owner / local only
 * (the project frame is never drawn for a reviewer link, and the server answers 403).
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { BOARD_SECTIONS, inSection, type BoardResponse, type BoardSection, type Placed } from "@core/board";
import { PUBLISH_NETWORKS, networkLink } from "@core/publish";
import { api } from "../api/client";
import { thumbUrl } from "../lib/assetStatus";
import { SECTION_EMPTY, SECTION_TITLE, SEND_MARK, dashHref, latestSends, linesOf, pieceKey, pieceNames, placedPieces, readFilters, sendLabel } from "../lib/dashboard";
import { deviceZone, networkName, plural, zoneName } from "../lib/publishTo";
import { HOME, formatRoute, navigate, onLinkClick } from "../lib/routes";
import { useFrame } from "./AppShell";
import "./Dashboard.css";

const REFRESH_MS = 60_000;
/** cards of each section before "Show all": what needs attention takes one line of the desktop, so the rest stays in sight */
const FIRST: Record<BoardSection, number> = { attention: 3, ready: 6, scheduled: 6, published: 6 };

function useBoard() {
  const [data, setData] = useState<BoardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const reload = useCallback(() => {
    api.board().then((d) => { setData(d); setError(null); setNow(Date.now()); }, (e: Error) => setError(e.message));
  }, []);
  useEffect(() => {
    reload();
    const whenSeen = () => { if (document.visibilityState === "visible") reload(); };
    const id = window.setInterval(whenSeen, REFRESH_MS);
    document.addEventListener("visibilitychange", whenSeen);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", whenSeen); };
  }, [reload]);
  return { data, error, now, reload };
}

export function Dashboard({ search }: { search: URLSearchParams }) {
  const { data, error, now, reload } = useBoard();
  const mode = useFrame()?.mode;
  const query = search.toString();
  const filters = useMemo(() => readFilters(new URLSearchParams(query)), [query]);
  const names = useMemo(() => (data ? pieceNames(data) : new Map<string, { name: string; project: string }>()), [data]);
  const placed = useMemo(() => (data ? placedPieces(data, filters, now) : []), [data, filters, now]);
  // a filter replaces the address: "back" leaves the dashboard
  const set = (change: Record<string, string | null>) => navigate(dashHref(search, change), { replace: true });

  return (
    <div className="page dash">
      <header className="dash-head">
        <h2>Dashboard</h2>
        {mode === "none" && <a href={HOME} onClick={(e) => onLinkClick(e, HOME)}>Projects</a>}
        {data && <InReview data={data} project={filters.project} />}
      </header>
      {error && (
        <div className="banner warn" role="alert">
          <span>{data ? "Cannot refresh the dashboard" : "Cannot load the dashboard"}: {error}</span>
          <button type="button" className="btn small" onClick={reload}>Try again</button>
        </div>
      )}
      {!data && !error && <p className="muted">Loading…</p>}
      {data && <Notices data={data} project={filters.project} />}
      {data && data.root.configured && (
        <>
          <div className="dash-filters" role="group" aria-label="Filters">
            <Select label="Project" all="All projects" value={filters.project} options={data.projects.map((p) => [p.path, p.name])} onChange={(project) => set({ project })} />
            <Select label="Network" all="All networks" value={filters.network} options={PUBLISH_NETWORKS.map((n) => [n, networkName(n)])} onChange={(network) => set({ network })} />
            {(filters.project || filters.network) && <button type="button" className="btn" onClick={() => set({ project: null, network: null })}>Clear</button>}
          </div>
          <Videos placed={placed} names={names} now={now} show={filters.show} onShow={(show) => set({ show })} />
        </>
      )}
    </div>
  );
}

function Select({ label, all, value, options, onChange }: { label: string; all: string; value: string | null; options: [string, string][]; onChange: (v: string | null) => void }) {
  return (
    <select aria-label={label} className={value ? "is-on" : ""} value={value ?? ""} onChange={(e) => onChange(e.target.value || null)}>
      <option value="">{all}</option>
      {value && !options.some(([v]) => v === value) && <option value={value}>{value} (not found)</option>}
      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
    </select>
  );
}

/** What is still being edited is only counted: its place is the Review list. */
function InReview({ data, project }: { data: BoardResponse; project: string | null }) {
  const mine = data.projects.filter((p) => p.inReview > 0 && (!project || p.path === project));
  const total = mine.reduce((n, p) => n + p.inReview, 0);
  if (!total) return null;
  const to = mine.length === 1 ? `${formatRoute(mine[0].path, "review")}?list=1` : HOME;
  return <a className="dash-edit" href={to} onClick={(e) => onLinkClick(e, to)}>{plural(total, "video")} still in review</a>;
}

function Notices({ data, project }: { data: BoardResponse; project: string | null }) {
  const bad = data.projects.filter((p) => p.problem && (!project || p.path === project));
  const said = bad.slice(0, 3).map((p) => p.name).join(", ") + (bad.length > 3 ? ` and ${bad.length - 3} more` : "");
  return (
    <>
      {!data.root.configured && <div className="banner info" role="status"><span>No projects root is set. Start Frameback with <code>--root &lt;folder&gt;</code> to see your videos here.</span></div>}
      {data.root.error && <div className="banner warn" role="alert"><span>The projects root cannot be read: {data.root.error}</span></div>}
      {data.truncated && <div className="banner info" role="status"><span>The folder is large: some projects may be missing here.</span></div>}
      {bad.length > 0 && <div className="banner warn" role="alert"><span>Not everything could be read in {said}: a video may be missing here, or be out already. Open it in Publish before you schedule it.</span></div>}
    </>
  );
}

type Names = ReturnType<typeof pieceNames>;

function Videos({ placed, names, now, show, onShow }: { placed: Placed[]; names: Names; now: number; show: BoardSection | null; onShow: (s: BoardSection | null) => void }) {
  return (
    <>
      <div className="dash-counts" role="group" aria-label="Show one state">
        {BOARD_SECTIONS.map((s) => {
          const n = inSection(placed, s).length;
          return <button key={s} type="button" className={`dash-count${s === "attention" && n ? " is-warn" : ""}`} aria-pressed={show === s} onClick={() => onShow(show === s ? null : s)}><b>{n}</b>{SECTION_TITLE[s]}</button>;
        })}
      </div>
      <div className={`dash-cols${show ? "" : " is-all"}`}>
        {BOARD_SECTIONS.filter((s) => (show ? s === show : true)).map((s) => {
          const mine = inSection(placed, s);
          if (s === "attention" && !mine.length && !show) return null; // the count already says zero
          const first = show ? mine : mine.slice(0, FIRST[s]);
          return (
            <section key={s} className="dash-sec" data-sec={s} aria-label={SECTION_TITLE[s]}>
              <header>
                <h3>{SECTION_TITLE[s]}</h3>
                <span className="muted">{mine.length}{s === "scheduled" && mine.length > 0 && ` · ${zoneName(deviceZone())}`}</span>
                {show && <button type="button" className="btn small" onClick={() => onShow(null)}>Show every state</button>}
              </header>
              {mine.length === 0 && <p className="dash-empty">{SECTION_EMPTY[s]}</p>}
              <ul className="dash-rows">{first.map((x) => <Card key={pieceKey(x.piece)} x={x} section={s} names={names} now={now} />)}</ul>
              {first.length < mine.length && <button type="button" className="btn dash-more" onClick={() => onShow(s)}>Show all {mine.length}</button>}
            </section>
          );
        })}
      </div>
    </>
  );
}

function Card({ x, section, names, now }: { x: Placed; section: BoardSection; names: Names; now: number }) {
  const p = x.piece;
  const name = names.get(pieceKey(p));
  const to = formatRoute(p.project, "publish", [p.id]);
  const sends = latestSends(x.sends);
  const unverified = x.sends.some((s) => s.publication.foreign);
  return (
    <li className="dash-row" data-sec={section}>
      <a className="dash-pic" href={to} onClick={(e) => onLinkClick(e, to)} tabIndex={-1} aria-hidden>
        {p.thumb && <img src={thumbUrl(p.project, p.thumb)} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />}
      </a>
      <div className="dash-body">
        <a className="dash-name" href={to} onClick={(e) => onLinkClick(e, to)} title={name?.name}>{name?.name ?? p.id}</a>
        <span className="dash-sub" title={p.project}>{name?.project ?? p.project}</span>
        {linesOf(x, section, now).map((l) => <span key={l.text} className={`dash-main${l.tone ? ` t-${l.tone}` : ""}`}>{l.text}</span>)}
        {p.reopened && <span className="dash-note">Its final is reopened for changes.</span>}
        {sends.length > 0 ? (
          <span className="dash-nets">
            {sends.map((s) => {
              const m = SEND_MARK[s.kind];
              const link = s.kind === "published" ? networkLink(s.network, s.url) : null;
              const label = sendLabel(s, sends);
              return (
                <span key={`${s.publication.id} ${s.network} ${s.accountName}`} title={`${networkName(s.network)} (${s.accountName}): ${m.label}`}>
                  <i aria-hidden className={m.tone ? `t-${m.tone}` : ""}>{m.mark}</i> {link ? <a href={link} target="_blank" rel="noreferrer noopener">{label}</a> : label}<span className="sr-only"> {m.label}</span>
                </span>
              );
            })}
          </span>
        ) : !!p.platforms?.length && <span className="dash-nets">For {p.platforms.map(networkName).join(", ")}</span>}
        {unverified && <span className="dash-note">From a record made elsewhere: not verified.</span>}
      </div>
    </li>
  );
}
