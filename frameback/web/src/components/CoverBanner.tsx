/**
 * BL-105: on the video review, which cover this version carries (from its timeline sidecar) and, when the owner accepted
 * another one, the invitation to regenerate the video with it. The invitation leads to "Process review"; nothing starts
 * by itself (the agent may be working on comments, and more can still be added).
 */
import { useEffect, useState } from "react";
import type { Comment, Review } from "@core/schema";
import { api } from "../api/client";
import { coverInvitation, coverLabel, pendingCover, queuedInvitation } from "../lib/videoCover";
import { useFrame } from "./AppShell";

/** A cover change queued while this review is sent / processing (it goes into the next round). */
function useQueued(state: Review["state"]): { basedOn: string | null } | null {
  const frame = useFrame();
  const [queued, setQueued] = useState<{ basedOn: string | null } | null>(null);
  const path = frame?.project?.path;
  const piece = frame?.piece;
  useEffect(() => {
    if (!path || !piece || state === "reviewing") return setQueued(null);
    let live = true;
    api.publishPackage(path, piece).then((r) => live && setQueued(r.pieces[0]?.elements.find((e) => e.key === "video")?.cover?.queued ?? null), () => undefined);
    return () => { live = false; };
  }, [path, piece, state]);
  return queued;
}

export function CoverBanner({ carries, reviewState, comments, canProcess, onProcess }: { carries: string | null; reviewState: Review["state"]; comments: Comment[]; canProcess: boolean; onProcess: () => void }) {
  const pending = pendingCover(comments);
  const queued = useQueued(reviewState);
  if (!pending && queued)
    return <div className="banner info" role="status" data-cover-banner="queued"><span><strong>{queuedInvitation(queued.basedOn)}</strong></span></div>;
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
