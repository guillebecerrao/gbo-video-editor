import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import type { Comment } from "@core/schema";
import { useTime, type VideoController } from "../hooks/useVideo";
import { isResolved, spanOf } from "../lib/comments";

interface MobileProgressProps {
  video: VideoController;
  duration: number;
  comments: Comment[];
  focusId: string | null;
  onSeek: (t: number) => void;
  onFocusComment: (c: Comment) => void;
}

/**
 * The mobile stand-in for the multi-track timeline: a progress bar with one marker per comment.
 * Tap or drag on the bar to seek; tap a marker to jump to that comment.
 *
 * SLOT: BL-031 (mobile mini-timeline) replaces this component in App.tsx's `m-timeline-slot`.
 * Keep the same props contract (seek, comments, focus) when swapping it.
 */
export function MobileProgress({ video, duration, comments, focusId, onSeek, onFocusComment }: MobileProgressProps) {
  const time = useTime(video.time);
  const track = useRef<HTMLDivElement>(null);
  const scrubbing = useRef(false);
  const pct = (t: number) => (duration > 0 ? Math.min(100, Math.max(0, (t / duration) * 100)) : 0);

  const seekAt = (e: ReactPointerEvent) => {
    const b = track.current!.getBoundingClientRect();
    if (duration > 0) onSeek(Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) * duration);
  };
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubbing.current = true;
    seekAt(e);
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => { if (scrubbing.current) seekAt(e); };
  const up = () => { scrubbing.current = false; };

  return (
    <div
      className="m-progress"
      role="slider"
      aria-label="Position in the video"
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(time)}
      tabIndex={0}
    >
      <div className="m-progress-track" ref={track} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="m-progress-rail"><i style={{ width: `${pct(time)}%` }} /></div>
        {comments.map((c) => {
          const { start, end } = spanOf(c);
          return end > start ? (
            <i
              key={`r${c.id}`}
              className={`m-range st-${c.agent.status}${isResolved(c) ? " resolved" : ""}`}
              style={{ left: `${pct(start)}%`, width: `${Math.max(0.5, pct(end) - pct(start))}%` }}
            />
          ) : null;
        })}
        {comments.map((c) => (
          <button
            key={c.id}
            className={`m-marker st-${c.agent.status}${isResolved(c) ? " resolved" : ""}${c.id === focusId ? " focus" : ""}`}
            style={{ left: `${pct(c.anchor.time.start)}%` }}
            aria-label={`Comment ${c.id.replace(/^c-0*/, "#")}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onFocusComment(c)}
          />
        ))}
        <span className="m-playhead" style={{ left: `${pct(time)}%` }} aria-hidden />
      </div>
    </div>
  );
}
