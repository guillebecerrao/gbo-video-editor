/**
 * BL-168 — what changed since the previous version: a lane on the desktop timeline, marks on the phone's mini-map, and
 * "Next change". Owner and local only: a reviewer's bundle has no `previous`, so nothing is asked.
 */
import { useEffect, useRef, useState } from "react";
import type { ChangeSpan, RoundChangesView } from "@core/changes";
import { api } from "../api/client";
import type { TimeStore } from "../hooks/useVideo";
import { changeTitle, changesSummary, nextChange } from "../lib/changes";
import "./ChangesLane.css";

/** The changes against the previous version; null while unknown, without a previous version or a timeline. */
export function useChanges(rid: string | undefined, previous: string | null | undefined): RoundChangesView | null {
  const [view, setView] = useState<RoundChangesView | null>(null);
  useEffect(() => {
    setView(null);
    if (!rid || !previous) return;
    let cancelled = false;
    api.changes(rid).then((v) => { if (!cancelled && !v.reason) setView(v); }, () => { /* optional: nothing shown */ });
    return () => { cancelled = true; };
  }, [rid, previous]);
  return view;
}

const kindClass = (s: ChangeSpan) => `chg k-${s.kinds.includes("graphic") && s.kinds.length === 1 ? "graphic" : s.kinds.includes("layout") && !s.kinds.includes("cut") ? "layout" : "cut"}`;

export function NextChange({ view, time, onSeek, compact }: { view: RoundChangesView; time: TimeStore; onSeek: (t: number) => void; compact?: boolean }) {
  // right after a jump the player may still report a frame from before it: count from the jump for a moment
  const last = useRef({ t: -1, at: 0 });
  const go = () => {
    const now = Date.now() - last.current.at < 1500 ? Math.max(time.get(), last.current.t) : time.get();
    const s = nextChange(view.spans, now);
    if (!s) return;
    last.current = { t: s.start, at: Date.now() };
    onSeek(s.start);
  };
  if (!view.spans.length) return <span className="chg-none" title={changesSummary(view)}>{compact ? "No changes" : changesSummary(view)}</span>;
  return (
    <button
      className="btn small chg-next" data-next-change title={`${changesSummary(view)} — jump to the next one`}
      onClick={go}
    >Next change<span className="lane-count">{view.spans.length}</span></button>
  );
}

export function DesktopChangesLane({ view, pps, t0, t1, gutter, onSeek }: { view: RoundChangesView; pps: number; t0: number; t1: number; gutter: number; onSeek: (t: number) => void }) {
  return (
    <div className="lane lane-changes" data-changes>
      <div className="lane-label" title={changesSummary(view)}>Changes<span className="lane-count">{view.spans.length}</span></div>
      <div className="lane-track" style={{ left: gutter }}>
        {view.spans.filter((s) => s.end + 4 / pps >= t0 && s.start <= t1).map((s) => (
          <button
            key={s.start} className={kindClass(s)} style={{ left: s.start * pps, width: Math.max(4, (s.end - s.start) * pps) }}
            title={changeTitle(s)} aria-label={`Change ${changeTitle(s)}`} onClick={(e) => { e.stopPropagation(); onSeek(s.start); }}
          />
        ))}
      </div>
    </div>
  );
}

/** The changed stretches on the phone's mini-map of the whole video. */
export function ChangeMarks({ view, duration }: { view: RoundChangesView | null; duration: number }) {
  if (!view || !(duration > 0)) return null;
  return <>{view.spans.map((s) => <i key={s.start} className={`mm-${kindClass(s).replace(" ", " mm-")}`} data-change-mark aria-hidden style={{ left: `${(s.start / duration) * 100}%`, width: `${((s.end - s.start) / duration) * 100}%` }} />)}</>;
}
