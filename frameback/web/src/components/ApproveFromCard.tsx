/**
 * BL-156: "Approve as final" for a cover or a text from its card in the dashboard. The same dialog and the same approval
 * as everywhere; here the cover or the whole text is shown first, and nothing can be approved until it is on screen.
 */
import { useEffect, useState } from "react";
import type { PostBlock } from "@core/post";
import { api } from "../api/client";
import { fileUrl } from "../lib/files";
import { blockTitle } from "../lib/postReview";
import { ApproveFinalDialog } from "./ApproveFinalDialog";

interface Props { project: string; piece: string; what: "cover" | "text"; file: string; onClose: () => void; onApproved: () => void }

export function ApproveFromCard({ project, piece, what, file, onClose, onApproved }: Props) {
  const [shown, setShown] = useState(false);
  const [blocks, setBlocks] = useState<PostBlock[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (what !== "text") return;
    let live = true;
    api.publishPackage(project, piece).then((r) => {
      if (!live) return;
      const post = r.pieces[0]?.elements.find((e) => e.key === "post");
      if (post?.file?.path !== file) setError("The text changed meanwhile. Close this and look again.");
      else if (!post.blocks?.length) setError(`The text cannot be shown: ${post.postError ?? "it is empty"}.`);
      else { setBlocks(post.blocks); setShown(true); }
    }, (e: Error) => live && setError(`The text cannot be shown: ${e.message}`));
    return () => { live = false; };
  }, [project, piece, what, file]);

  return (
    <ApproveFinalDialog projectPath={project} file={file} ready={shown} onClose={onClose} onApproved={onApproved}>
      {error ? <p className="warn-box" role="alert">{error}</p> : what === "cover" ? (
        <img className="final-cover" src={fileUrl(project, file)} alt="The cover you are about to approve" onLoad={() => setShown(true)} onError={() => setError("The cover cannot be shown.")} data-approve-preview />
      ) : blocks ? (
        <div className="final-text" tabIndex={0} role="region" aria-label="The text you are about to approve" data-approve-preview>
          {blocks.map((b) => <section key={b.id}><h4>{blockTitle(b)}</h4><p>{b.text}</p></section>)}
        </div>
      ) : <p className="muted">Loading the text…</p>}
    </ApproveFinalDialog>
  );
}
