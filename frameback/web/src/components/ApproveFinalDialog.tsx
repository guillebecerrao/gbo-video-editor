/**
 * "Approve as final" confirmation (EP-006 N9, SPEC §8.2). Asks the server what the approval would do (dryRun: source,
 * destination, subtitles, the final it replaces, open comments) and only then lets the owner confirm. Frameback copies
 * the file to final/<piece>/ (BL-090); nothing is moved out of the deliveries and nothing is deleted (a replaced final
 * goes to final/<piece>/.previous/). Names are rendered as text.
 */
import { useEffect, useState, type ReactNode } from "react";
import type { ApproveFinalPreview, ApproveFinalResponse } from "@core/api";
import { api, ApiError } from "../api/client";
import { Modal } from "./Modal";

export const TEMPLATE_REQUIRED = "Adopt the template first";
/** Longer hint: the AdoptBar (BL-053) sits at the top of every page of a project without the template. */
export const TEMPLATE_REQUIRED_HINT = `${TEMPLATE_REQUIRED} (“Adopt template…” at the top of the page) to approve finals.`;

const baseName = (p: string) => p.slice(p.lastIndexOf("/") + 1);

function errorText(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.code === "template_required") return `${TEMPLATE_REQUIRED}: this project has no proyecto.json yet. Use “Adopt template…” at the top of the page.`;
    if (e.code === "not_versioned") return "Only a versioned file (…_v07) in the deliveries can be approved as final.";
    if (e.code === "no_space") return "There is not enough free space on the computer. Nothing was changed.";
    if (e.status === 403) return "Approving as final is only available to the project owner.";
    return e.message;
  }
  return (e as Error)?.message ?? "Something went wrong.";
}

export function ApproveFinalDialog({ projectPath, file, ready = true, children, onClose, onApproved }: {
  projectPath: string;
  /** versioned file, relative to the project */
  file: string;
  /** BL-156: what is being approved, shown first where it is not already on screen; `ready`: it can be seen */
  children?: ReactNode;
  ready?: boolean;
  onClose: () => void;
  onApproved?: (res: ApproveFinalResponse) => void;
}) {
  const [preview, setPreview] = useState<ApproveFinalPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<ApproveFinalResponse | null>(null);

  useEffect(() => {
    let live = true;
    api.approveFinalPreview({ path: projectPath, file }).then(
      (p) => live && setPreview(p),
      (e) => live && setError(errorText(e)),
    );
    return () => { live = false; };
  }, [projectPath, file]);

  const open = preview?.openComments ?? 0;
  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await api.approveFinal({ path: projectPath, file, acknowledgeOpen: open > 0 });
      setDone(res);
      onApproved?.(res);
    } catch (e) {
      // comments opened since the preview: show the count and ask again
      if (e instanceof ApiError && e.code === "open_comments") {
        try { setPreview(await api.approveFinalPreview({ path: projectPath, file })); } catch { /* keep the old one */ }
      }
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  /** the folder of a project-relative path (`final/reel/x.mp4` → `final/reel`) */
  const dirOf = (rel: string) => (rel.includes("/") ? rel.slice(0, rel.lastIndexOf("/")) : rel);

  return (
    <Modal title="Approve as final" onClose={onClose}>
      <div className="modal-body final-dialog">
        {done ? (
          <p className="ok-box" role="status">
            {preview?.alreadyFinal ? <>Approved ✓ <strong>{done.final.file}</strong> stays the final.</> : <>Approved ✓ Copied to <strong>{done.final.file}</strong>{done.final.srt ? " with its subtitles" : ""}.</>}
            {done.replaced ? ` The previous final was kept in ${dirOf(done.replaced)}/.` : ""}
          </p>
        ) : (
          <>
            {children}
            <p>{preview?.alreadyFinal
              ? "This version already is the final. Approving it again closes the reopening; the final file does not change."
              : "Frameback copies this version to the project’s final folder. The original stays where it is; nothing is deleted."}</p>
            {!preview && !error && <p className="muted">Checking…</p>}
            {preview && (
              <dl className="final-names">
                <div><dt>Source</dt><dd>{baseName(preview.from)}</dd></div>
                <span className="final-arrow" aria-hidden>↓</span>
                <div><dt>Destination</dt><dd>{preview.to}</dd></div>
                {preview.srt && <div><dt>Subtitles</dt><dd>{preview.srt}</dd></div>}
              </dl>
            )}
            {preview?.replaces && (
              <p className="muted small">The current final <span className="mono">{baseName(preview.replaces)}</span> moves to {dirOf(preview.to)}/.previous/ (kept, not deleted).</p>
            )}
            {open > 0 && (
              <p className="warn-box"><strong>{open} open comment{open === 1 ? "" : "s"}</strong> on this version. You can approve it anyway; the comments stay as they are.</p>
            )}
          </>
        )}
        {error && <p className="warn-box" role="alert">{error}</p>}
      </div>
      <footer className="modal-foot final-dialog">
        {done ? (
          <button className="btn primary" onClick={onClose} autoFocus>Done</button>
        ) : (
          <>
            <button className="btn" onClick={onClose}>Cancel</button>
            <button className="btn primary" onClick={() => void confirm()} disabled={!preview || !ready || busy} autoFocus>
              {busy ? "Copying…" : open > 0 ? "Approve anyway" : "Approve as final"}
            </button>
          </>
        )}
      </footer>
    </Modal>
  );
}
