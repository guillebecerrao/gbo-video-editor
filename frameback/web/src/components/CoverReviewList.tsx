/**
 * The Publish section of the project frame (EP-004, BL-059): the project's asset reviews (covers, thumbnails, post
 * text) grouped by piece (BL-090 pattern); a row opens its review in place (`/p/<project>/publish/<piece>?r=<rid>`),
 * where App.tsx renders the covers view (image-set) or the post text view (post, BL-060). Owner / local only: a
 * reviewer never gets the frame, only the review they were given.
 */
import { useState, type ReactNode } from "react";
import type { ProjectDetail } from "@core/api";
import { api } from "../api/client";
import { publishGroups, versionLabel, type PublishRow } from "../lib/coverReview";
import { formatRoute, navigate, onLinkClick } from "../lib/routes";

const STATE_TEXT: Record<string, string> = {
  reviewing: "In review",
  submitted: "Sent to the agent",
  processing: "Agent working",
  delivered: "New version delivered",
  closed: "Closed",
};

interface Props {
  project: string;
  /** the piece in the URL (`/publish/<piece>`), or null for every piece */
  piece: string | null;
  rid: string | null;
  detail: ProjectDetail | null;
  loadError: string | null;
  renderReview: (rid: string) => ReactNode;
}

export function PublishSection({ project, piece, rid, detail, loadError, renderReview }: Props) {
  const [opening, setOpening] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (rid) return <div className="review-slot" key={rid}>{renderReview(rid)}</div>;
  if (loadError) return <div className="page"><h2>Publish</h2><p className="muted">Cannot load this project: {loadError}</p></div>;
  if (!detail) return <div className="page"><p className="muted">Loading…</p></div>;

  const all = publishGroups(detail.reviewables ?? [], detail.pieces.map((p) => p.id));
  const groups = piece ? all.filter((g) => g.piece === piece) : all;
  const label = (id: string | null) => (id ? detail.pieces.find((p) => p.id === id)?.label ?? id : "Other files");
  const open = async (r: PublishRow) => {
    setOpening(r.row.file);
    setError(null);
    try {
      const id = r.row.rid ?? (await api.openReview({ path: project, file: r.row.file })).rid;
      const p = r.row.piece ?? piece;
      navigate(`${formatRoute(project, "publish", p ? [p] : [])}?r=${encodeURIComponent(id)}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setOpening(null);
    }
  };
  const everyPiece = formatRoute(project, "publish");

  return (
    <div className="page review-list publish-list" data-publish-list>
      <h2>Publish</h2>
      {groups.length === 0 ? (
        <p className="muted">{piece ? `The agent has not produced covers or post text for “${label(piece)}” yet.` : "The agent has not produced covers, thumbnails or post text for this project yet."}</p>
      ) : (
        <p className="muted review-list-hint">Covers, thumbnails and post text by piece. Pick one to compare its variants, comment and choose.</p>
      )}
      {piece && all.length > groups.length && (
        <p><a className="link" href={everyPiece} onClick={(e) => onLinkClick(e, everyPiece)}>Show every piece</a></p>
      )}
      {error && <p className="banner warn" role="alert">{error}</p>}
      {groups.map((g) => (
        <section key={g.piece ?? "\u0000"} className="review-group" aria-label={label(g.piece)}>
          <h3 className="review-group-title">{label(g.piece)}</h3>
          <ul className="project-list review-rows">
            {g.rows.map((r) => {
              const busy = opening === r.row.file;
              const meta = [r.version != null ? `v${String(r.version).padStart(2, "0")}` : versionLabel(r.row.name), r.row.name].join(" · ");
              return (
                <li key={r.row.file}>
                  <button type="button" className="review-row" disabled={!r.row.openable || opening !== null} onClick={() => void open(r)} aria-busy={busy || undefined} title={r.row.file} data-publish-row={r.artifact}>
                    <span className="review-row-main">
                      <strong className="review-row-name">{r.label}</strong>
                      <span className="muted review-row-meta">{meta}</span>
                    </span>
                    <span className="review-row-tags">
                      {r.row.missing ? (
                        <span className="review-chip review-chip--off">File missing</span>
                      ) : r.row.review ? (
                        <>
                          <span className={`review-chip review-chip--${r.row.review.state}`}>{STATE_TEXT[r.row.review.state] ?? r.row.review.state}</span>
                          {r.row.review.counts.open > 0 ? <span className="review-chip review-chip--open">{r.row.review.counts.open} open</span> : <span className="muted review-row-count">{r.row.review.counts.total} comments</span>}
                        </>
                      ) : (
                        <span className="review-chip review-chip--new">Not reviewed yet</span>
                      )}
                      {busy && <span className="muted">Opening…</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
