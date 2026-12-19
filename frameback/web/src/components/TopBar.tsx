import { useEffect, useRef, useState } from "react";
import type { ReviewBundle, ReviewPresence } from "@core/api";
import type { Comment, Review } from "@core/schema";
import { filterCounts } from "../lib/comments";
import { hasSomethingToProcess, pendingCover } from "../lib/videoCover";
import { useMediaQuery } from "../hooks/useMediaQuery";
import { NO_HOVER_QUERY } from "../lib/layout";
import { navigate, onLinkClick } from "../lib/routes";
import { useFrame } from "./AppShell";
import { AgentPresence } from "./AgentPresence";
import { ApproveFinalDialog, TEMPLATE_REQUIRED } from "./ApproveFinalDialog";

const CHOOSE_FIRST = "Choose a variant first (star one)";
import { BackToIcon, ChevronIcon, HelpIcon, MoreIcon, SendIcon } from "./icons";

interface TopBarProps {
  bundle: ReviewBundle;
  review: Review;
  comments: Comment[];
  live: boolean;
  onProcess: () => void;
  onHelp: () => void;
  /** phone layout: name + version, Live and an overflow menu (everything else lives in it) */
  compact?: boolean;
  /** BL-077: is an agent listening (null until the first answer, or on an older server) */
  presence?: ReviewPresence | null;
}

const STATE_LABEL: Record<Review["state"], string> = {
  reviewing: "Reviewing",
  submitted: "Sent to agent",
  processing: "Processing",
  delivered: "Delivered",
  closed: "Closed",
};

export const APPROVED_AS_FINAL = "Approved as final";
/** BL-105 r2: a review with no open comment (the cover change counts as one) has nothing to send. */
export const NOTHING_TO_PROCESS = "Nothing to send yet: no open comments";

/** BL-100: Process review is only for a review still being worked on; an approved final has nothing left to send. */
export function processState(state: Review["state"], approvedAsFinal: boolean, coverPending = false, somethingToProcess = true): { enabled: boolean; title: string } {
  // BL-105: a cover change is a pending change like a comment: it re-enables the send even when the version is an approved final
  if (approvedAsFinal && coverPending && state === "reviewing") return { enabled: true, title: "Send the cover change to the agent" };
  if (approvedAsFinal) return { enabled: false, title: APPROVED_AS_FINAL };
  // BL-105 r2: enabled exactly when there is something to process (an open comment; the cover change is one)
  if (state === "reviewing" && !somethingToProcess && !coverPending) return { enabled: false, title: NOTHING_TO_PROCESS };
  if (state === "reviewing") return { enabled: true, title: "Send everything to the agent" };
  return { enabled: false, title: "This review was already sent" };
}

/** Is the version on screen already registered as an approved final of its piece? (false outside the project frame) */
export function useApprovedAsFinal(bundle: ReviewBundle): boolean {
  const frame = useFrame();
  const { file } = approvalFileOf(frame?.reviewFile ?? null, bundle);
  return !!file && !!frame?.approvedFiles?.includes(file);
}

export function TopBar({ bundle, review, comments, live, onProcess, onHelp, compact, presence = null }: TopBarProps) {
  const counts = filterCounts(comments);
  const approvedAsFinal = useApprovedAsFinal(bundle);
  const proc = processState(review.state, approvedAsFinal, !!pendingCover(comments), hasSomethingToProcess(comments));
  const inFrame = !!useFrame()?.project;
  if (compact) return <CompactTopBar bundle={bundle} review={review} counts={counts} live={live} onHelp={onHelp} presence={presence} />;
  return (
    <header className={`topbar${inFrame ? " in-frame" : ""}`}>
      <div className="brand" aria-label="Frameback">
        <span className="brand-mark" aria-hidden />
        <span className="brand-name">Frameback</span>
      </div>
      <BackToList />
      <Crumb />
      <VersionSwitcher bundle={bundle} />
      <ReviewStateChip state={review.state} final={approvedAsFinal} />
      {review.round > 1 && <span className="round" title="Feedback rounds on this version: it went up because the review was reopened">Round {review.round}</span>}
      <div className="counts" aria-label="Comment counts">
        <span title="All comments"><b>{counts.all}</b> {counts.all === 1 ? "comment" : "comments"}</span>
        <span title="Waiting on the agent" className={counts.needs_action ? "c-action" : ""}><b>{counts.needs_action}</b> open</span>
        <span title="Prepared by the agent" className={counts.prepared ? "c-prepared" : ""}><b>{counts.prepared}</b> prepared</span>
        <span title="Applied in a render" className={counts.applied ? "c-applied" : ""}><b>{counts.applied}</b> applied</span>
        {counts.needs_info > 0 && <span title="The agent asked a question" className="c-info"><b>{counts.needs_info}</b> need info</span>}
      </div>
      <span className="spacer" />
      <AgentPresence presence={presence} />
      <span className={`live${live ? " on" : ""}`} title={live ? "Live: updates from the agent arrive instantly" : "Reconnecting to the server…"}>
        <i /> {live ? "Live" : "Offline"}
      </span>
      <button className="icon-btn" onClick={onHelp} aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)"><HelpIcon /></button>
      <ApproveFinalButton bundle={bundle} />
      <button className="btn primary big" onClick={onProcess} disabled={!proc.enabled} title={proc.title}>
        <SendIcon /> Process review
      </button>
    </header>
  );
}

/** BL-123: the version that is the piece's approved final reads "Final ✓", never its review state ("Reviewing"). */
function ReviewStateChip({ state, final }: { state: Review["state"]; final: boolean }) {
  if (final) return <span className="state state-final" title={APPROVED_AS_FINAL}>Final ✓</span>;
  return <span className={`state state-${state}`}>{STATE_LABEL[state]}</span>;
}

/**
 * BL-123: back to the list the review was opened from: "← Reviews" (the Review section's list) or the section the review
 * lives in (Publish for a cover). Only inside the project frame.
 */
export function backTarget(frame: ReturnType<typeof useFrame>): { href: string; label: string } | null {
  if (!frame?.project) return null;
  const item = frame.items.find((i) => i.current && i.id !== "home");
  if (!item) return null;
  return { href: item.href, label: item.id === "review" ? "Reviews" : item.label };
}

function BackToList({ compact = false }: { compact?: boolean }) {
  const back = backTarget(useFrame());
  if (!back) return null;
  return (
    <a className={`back-to-list${compact ? " compact" : ""}`} href={back.href} onClick={(e) => onLinkClick(e, back.href)} title={`Back to ${back.label}`} aria-label={`Back to ${back.label}`}>
      <span aria-hidden>←</span> {back.label}
    </a>
  );
}

/** `Project ▸ piece ▾` inside the project frame (BL-046); nothing outside it. The version switcher follows it. */
function Crumb() {
  const frame = useFrame();
  if (!frame?.project) return null;
  const { project, piece, pieces } = frame;
  const current = pieces.find((p) => p.id === piece);
  return (
    <nav className="crumb" aria-label="Breadcrumb">
      <a href={frame.items.find((i) => i.id === "review")?.href ?? frame.homeHref} onClick={(e) => onLinkClick(e, frame.items.find((i) => i.id === "review")?.href ?? frame.homeHref)} title={project.path}>{project.name}</a>
      <span className="crumb-sep" aria-hidden>▸</span>
      {pieces.length > 1 ? (
        <select className="crumb-piece" aria-label="Piece" value={piece ?? ""} onChange={(e) => { const p = pieces.find((x) => x.id === e.target.value); if (p) navigate(p.href); }}>
          {pieces.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      ) : (
        <span className="crumb-piece-label">{current?.label ?? piece ?? "video"}</span>
      )}
      <span className="crumb-sep" aria-hidden>▸</span>
    </nav>
  );
}

function VersionSwitcher({ bundle }: { bundle: ReviewBundle }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const many = bundle.versions.length > 1;
  return (
    <div className="versions" ref={ref}>
      <button className="video-name" onClick={() => many && setOpen((o) => !o)} aria-haspopup={many ? "listbox" : undefined} aria-expanded={many ? open : undefined} disabled={!many} title={bundle.videoName}>
        <span className="name">{bundle.videoName}</span>
        {many && <ChevronIcon />}
      </button>
      {open && (
        <ul className="menu" role="listbox" aria-label="Versions">
          {bundle.versions.map((v) => (
            <li key={v.name} role="option" aria-selected={v.isCurrent}>
              {v.isCurrent || !v.rid ? (
                <span className={`menu-item${v.isCurrent ? " current" : " disabled"}`} title={v.rid ? undefined : "Not opened in Frameback yet. Run `frameback open` on it."}>
                  {v.name}{v.isCurrent ? " · current" : " · not opened"}
                </span>
              ) : (
                <a className="menu-item" href={`/?r=${encodeURIComponent(v.rid)}`}>{v.name}</a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * BL-051: "Approve as final" for the owner inside the project frame (never for a reviewer, who has no frame). A
 * project without the template shows it disabled with "Adopt the template first".
 */
export function approvalFileOf(reviewFile: string | null, bundle: ReviewBundle): { file: string | null; needsChoice: boolean } {
  const set = bundle.asset?.kind === "image-set" ? bundle.asset : null;
  if (!set || !reviewFile) return { file: reviewFile, needsChoice: false };
  // BL-096: a cover review approves the CHOSEN variant (same folder as the primary file), never the primary by accident
  const v = set.choice ? set.variants.find((x) => x.id === set.choice!.variant && !x.missing) : null;
  if (!v) return { file: reviewFile, needsChoice: true };
  const i = reviewFile.lastIndexOf("/");
  return { file: `${i >= 0 ? reviewFile.slice(0, i + 1) : ""}${v.name}`, needsChoice: false };
}

function useApproveFinal(bundle: ReviewBundle) {
  const frame = useFrame();
  const [open, setOpen] = useState(false);
  const project = frame?.project;
  const { file, needsChoice } = approvalFileOf(frame?.reviewFile ?? null, bundle);
  const available = !!project && !!file;
  const enabled = available && project!.template === "v1" && !needsChoice;
  const hint = needsChoice ? CHOOSE_FIRST : TEMPLATE_REQUIRED;
  const dialog = open && project && file ? (
    <ApproveFinalDialog projectPath={project.path} file={file} onClose={() => setOpen(false)} onApproved={() => frame?.refresh?.()} />
  ) : null;
  return { available, enabled, hint, open: () => setOpen(true), dialog };
}

/** Also the cover-variants view's own control (BL-105 r2), outside any top bar. */
export function ApproveFinalButton({ bundle }: { bundle: ReviewBundle }) {
  const a = useApproveFinal(bundle);
  const approved = useApprovedAsFinal(bundle);
  if (!a.available) return null;
  // BL-107: the version that already is the final is not offered again
  if (approved) return <span className="approved-final-note" role="status">{APPROVED_AS_FINAL}</span>;
  return (
    <>
      <button className="btn ok big approve-final" onClick={a.open} disabled={!a.enabled} title={a.enabled ? "Copy this version to the project's final folder" : a.hint}>
        Approve as final
      </button>
      {a.dialog}
    </>
  );
}

// ------------------------------------------------------------------ phone layout ----

function CompactTopBar({ bundle, review, counts, live, onHelp, presence }: {
  bundle: ReviewBundle;
  review: Review;
  counts: ReturnType<typeof filterCounts>;
  live: boolean;
  onHelp: () => void;
  presence: ReviewPresence | null;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const touch = useMediaQuery(NO_HOVER_QUERY);
  const frame = useFrame();
  const approve = useApproveFinal(bundle);
  const approvedAsFinal = useApprovedAsFinal(bundle);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <header className={`topbar compact${frame ? " in-frame" : ""}`}>
      {frame && (backTarget(frame) ? <BackToList compact /> : (
        <a className="icon-btn back-home" href={frame.homeHref} onClick={(e) => onLinkClick(e, frame.homeHref)} aria-label="Projects" title="Projects"><BackToIcon /></a>
      ))}
      <span className="brand-mark" aria-label="Frameback" role="img" />
      <VersionSwitcher bundle={bundle} />
      <span className="spacer" />
      <AgentPresence presence={presence} compact />
      <span className={`live${live ? " on" : ""}`} title={live ? "Live: updates from the agent arrive instantly" : "Reconnecting to the server…"}>
        <i /> {live ? "Live" : "Offline"}
      </span>
      <div className="overflow" ref={ref}>
        <button className="icon-btn" onClick={() => setOpen((o) => !o)} aria-label="More" aria-haspopup="menu" aria-expanded={open}><MoreIcon /></button>
        {open && (
          <div className="menu overflow-menu" role="menu" aria-label="More">
            <div className="overflow-status">
              <ReviewStateChip state={review.state} final={approvedAsFinal} />
              {review.round > 1 && <span className="round">Round {review.round}</span>}
            </div>
            {presence && <div className="overflow-presence"><AgentPresence presence={presence} inline /></div>}
            <dl className="overflow-counts" aria-label="Comment counts">
              <div><dt>Comments</dt><dd>{counts.all}</dd></div>
              <div><dt>Open</dt><dd className={counts.needs_action ? "c-action" : ""}>{counts.needs_action}</dd></div>
              <div><dt>Prepared</dt><dd className={counts.prepared ? "c-prepared" : ""}>{counts.prepared}</dd></div>
              <div><dt>Applied</dt><dd className={counts.applied ? "c-applied" : ""}>{counts.applied}</dd></div>
              {counts.needs_info > 0 && <div><dt>Need info</dt><dd className="c-info">{counts.needs_info}</dd></div>}
            </dl>
            {frame && frame.mode === "none" && frame.items.map((it) => (
              <a key={it.id} className="menu-item" role="menuitem" href={it.href} aria-current={it.current ? "page" : undefined} onClick={(e) => { setOpen(false); onLinkClick(e, it.href); }}>
                <it.icon /> {it.label}
              </a>
            ))}
            {approve.available && !approvedAsFinal && (
              <button className="menu-item" role="menuitem" disabled={!approve.enabled} onClick={() => { setOpen(false); approve.open(); }} title={approve.enabled ? undefined : approve.hint}>
                ✓ {approve.enabled ? "Approve as final" : `Approve as final · ${approve.hint}`}
              </button>
            )}
            {!touch && (
              <button className="menu-item" role="menuitem" onClick={() => { setOpen(false); onHelp(); }}>
                <HelpIcon /> Keyboard shortcuts
              </button>
            )}
          </div>
        )}
      </div>
      {approve.dialog}
    </header>
  );
}
