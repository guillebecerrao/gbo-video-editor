/**
 * BL-105: on the video review, which cover this version carries (from its timeline sidecar) and, when the owner accepted
 * another one, the invitation to regenerate the video with it. The invitation leads to "Process review"; nothing starts
 * by itself (the agent may be working on comments, and more can still be added).
 */
import type { Comment } from "@core/schema";
import { coverInvitation, coverLabel, pendingCover } from "../lib/videoCover";

export function CoverBanner({ carries, comments, canProcess, onProcess }: { carries: string | null; comments: Comment[]; canProcess: boolean; onProcess: () => void }) {
  const pending = pendingCover(comments);
  if (!pending && !carries) return null;
  return (
    <div className={`banner ${pending ? "info" : "success"}`} role="status" data-cover-banner={pending ? "pending" : "carries"}>
      {pending ? (
        <>
          <span><strong>{coverInvitation(pending.basedOn)}</strong>{carries ? <> This version carries {coverLabel(carries)}.</> : null}</span>
          <button type="button" className="btn small" onClick={onProcess} disabled={!canProcess} title={canProcess ? "Send everything to the agent" : "This review was already sent"}>Process review</button>
        </>
      ) : (
        <span>This version carries <strong>{coverLabel(carries)}</strong> as its first frame and cover art.</span>
      )}
    </div>
  );
}
