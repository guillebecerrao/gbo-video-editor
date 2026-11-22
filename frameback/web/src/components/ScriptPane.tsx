import type { ReviewScript } from "@core/schema";
import type { VideoController } from "../hooks/useVideo";

/**
 * Contract between the layout (BL-036) and the script view (BL-037).
 * The layout mounts one <ScriptPane> per surface: the desktop/tablet column ("column") and the phone Sheet tab ("sheet").
 */
export interface ScriptPaneProps {
  /** Review id, for fetching the frozen script. */
  rid: string;
  /** The frozen script reference of this review (`review.script`); null = this video has no script. */
  script: ReviewScript | null;
  /** Frames per second of the video, for timecodes. */
  fps: number;
  /** Playback controller: `video.time` is the playhead store (use `useTime` or subscribe), `video.playing` the state. */
  video: VideoController;
  /** Seek the video (frame-snapped). Every click in the script goes through this. */
  onSeek: (t: number) => void;
  /** "column": desktop/tablet pane beside or instead of the video. "sheet": a tab of the phone bottom sheet. */
  surface: "column" | "sheet";
}

/** Placeholder until BL-037 fills it: only the empty state. */
export function ScriptPane({ script, surface }: ScriptPaneProps) {
  return (
    <div className={`script-pane ${surface}`} aria-label="Script">
      {script ? (
        <p className="script-empty">The script view is coming soon.</p>
      ) : (
        <p className="script-empty">No script for this video yet</p>
      )}
    </div>
  );
}
