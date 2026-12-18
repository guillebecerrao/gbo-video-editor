/**
 * "Ask the agent" per artifact in Publish (BL-101, PROTOCOL §10.8): always there (also with nothing produced, also before
 * the final video is approved), with three kinds — generate · variants (1–6) · redo (from scratch | on top of a version
 * or variant) — free text, and the round's comments of the artifact's review when it has one.
 *
 * Transport: the request FILE in `contexto/pedidos/` is always written (source of truth, stable requestId, state in its
 * `.status.json`, PROTOCOL §11); when an agent is listening to the piece's video review (BL-077) a request-comment with
 * the same requestId is added as a live notice. The base video is frozen by the server and the panel says which one.
 * Frameback never generates or runs anything; the text is untrusted data for the agent. Owner / local only
 * (`request.create`).
 */
import { useCallback, useEffect, useState } from "react";
import type { AgentRequestView, PackageElement, PiecePackage } from "@core/api";
import { formatRequest } from "@core/export";
import { api } from "../api/client";
import { VARIANTS_MAX, VARIANTS_MIN } from "../lib/coverReview";
import {
  ASK_KINDS, ASK_KIND_LABEL, ASK_STATE_LABEL, artifactName, askBase, baseVideoFile, baseVideoLabel, buildRequest, describeRequest, fileAsks, initialForm, shouldNotify,
  type AskArtifact, type AskForm, type AskKind,
} from "../lib/askAgent";

const POLL_MS = 20_000;

/** The request files of the project (re-read every 20 s while visible) and whether this access may ask. */
export function useAsks(projectPath: string) {
  const [files, setFiles] = useState<AgentRequestView[]>([]);
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    let live = true;
    api.me().then((me) => live && setAllowed(me.capabilities.includes("request.create")), () => live && setAllowed(false));
    return () => { live = false; };
  }, []);
  const reload = useCallback(async () => {
    const f = await api.agentRequests(projectPath).catch(() => null);
    if (f) setFiles(f.requests);
  }, [projectPath]);
  useEffect(() => {
    if (!allowed) return;
    void reload();
    const t = setInterval(() => { if (document.visibilityState === "visible") void reload(); }, POLL_MS);
    return () => clearInterval(t);
  }, [reload, allowed]);
  return { files, allowed, reload };
}

export type Asks = ReturnType<typeof useAsks>;

export function AskAgent({ projectPath, pkg, el, asks }: { projectPath: string; pkg: PiecePackage; el: PackageElement; asks: Asks }) {
  const artifact = el.key as AskArtifact;
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<AskForm>(() => initialForm(el));
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const video = pkg.elements.find((e) => e.key === "video");
  const baseLabel = baseVideoLabel(video);
  const list = fileAsks(asks.files, pkg.piece, artifact);
  const reviewRid = el.review?.rid ?? null;
  const stems = askBase(el).stems;
  const set = (patch: Partial<AskForm>) => setForm((f) => ({ ...f, ...patch }));
  if (!asks.allowed) return null;

  const toggle = () => {
    if (!open) { setForm(initialForm(el)); setText(""); setError(null); setSent(null); }
    setOpen(!open);
  };
  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      const request = buildRequest(form);
      const described = describeRequest(request, baseLabel);
      const body = text.trim() ? `${described}\n\n${text.trim()}` : described;
      // 1) the file: always, the source of truth (the server sets requestId and freezes baseVideo)
      const file = baseVideoFile(video);
      const view = await api.createAgentRequest({ path: projectPath, kind: request.kind, text: body, refs: file ? [file] : [], pieces: [pkg.piece], asset: request });
      // 2) a live notice, only when somebody is listening; it carries the same requestId and baseVideo
      let live = false;
      const vr = video?.review ?? null;
      if (vr?.rid && vr.state === "reviewing" && view.asset) {
        const presence = await api.presence(vr.rid).catch(() => null);
        if (shouldNotify(vr, presence)) {
          try {
            await api.createComment(vr.rid, { comment: { anchor: { scope: "video" }, category: "other", priority: "should", body, request: view.asset } });
            live = true;
          } catch { /* the file is there: the notice is a courtesy */ }
        }
      }
      setSent(live ? "Sent: the agent that is listening was told, and it is saved as a request." : "Saved as a request: the agent picks it up in its next session.");
      setText("");
      setOpen(false);
      await asks.reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const kinds = ASK_KINDS;
  const noBase = stems.length === 0;
  const choose = artifact === "post" ? stems.length > 0 : stems.length > 1;

  return (
    <div className="pp-ask" data-ask={artifact}>
      <button type="button" className="btn pp-ask-btn" onClick={toggle} aria-expanded={open}>Ask the agent</button>
      {sent && !open && <p className="pp-ask-sent small" role="status">{sent}</p>}
      {open && (
        <form className="pp-ask-form" aria-label={`Ask the agent for ${artifactName(artifact)}`} onSubmit={(e) => { e.preventDefault(); void send(); }}>
          <div className="pp-ask-kinds" role="radiogroup" aria-label="What to ask">
            {kinds.map((k: AskKind) => (
              <label key={k} className={`pp-ask-kind${form.kind === k ? " on" : ""}`}>
                <input type="radio" name={`ask-kind-${artifact}`} checked={form.kind === k} onChange={() => set({ kind: k })} />
                {ASK_KIND_LABEL[k]}
              </label>
            ))}
          </div>
          {form.kind === "variants" && (
            <div className="pp-ask-row">
              <span className="pp-ask-step" role="group" aria-label="Number of variants">
                <button type="button" onClick={() => set({ count: Math.max(VARIANTS_MIN, form.count - 1) })} disabled={form.count <= VARIANTS_MIN} aria-label="Fewer variants">−</button>
                <output data-ask-count>{form.count}</output>
                <button type="button" onClick={() => set({ count: Math.min(VARIANTS_MAX, form.count + 1) })} disabled={form.count >= VARIANTS_MAX} aria-label="More variants">+</button>
              </span>
              <span>{form.count === 1 ? "variant" : "variants"}</span>
              {choose && <BasedOn stems={stems} value={form.basedOn} onChange={(basedOn) => set({ basedOn })} label="based on" />}
            </div>
          )}
          {form.kind === "redo" && (
            <div className="pp-ask-row" role="radiogroup" aria-label="Redo from">
              <label><input type="radio" name={`ask-from-${artifact}`} checked={form.from === "scratch"} onChange={() => set({ from: "scratch", basedOn: "" })} /> From scratch</label>
              <label className={noBase ? "off" : undefined}>
                <input type="radio" name={`ask-from-${artifact}`} checked={form.from === "version"} disabled={noBase} onChange={() => set({ from: "version", basedOn: stems[0]?.stem ?? "" })} />
                {" "}On top of {noBase ? "a version (none yet)" : "the current version"}
              </label>
              {form.from === "version" && stems.length > 1 && <BasedOn stems={stems} value={form.basedOn} onChange={(basedOn) => set({ basedOn })} label="variant" required />}
            </div>
          )}
          {reviewRid && form.kind !== "generate" && (
            <label className="pp-ask-comments">
              <input type="checkbox" checked={form.reviewId === reviewRid} onChange={(e) => set({ reviewId: e.target.checked ? reviewRid : null })} />
              {" "}Use the comments of this version’s review
            </label>
          )}
          <label className="pp-ask-text">
            <span className="muted small">Details for the agent (optional)</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={4000} placeholder="e.g. warmer background, bigger title" />
          </label>
          <p className="muted small pp-ask-base" data-ask-base>
            {baseLabel ? `Starts from ${baseLabel}.` : "No video yet: the agent starts from the project’s material."}
          </p>
          {error && <p className="pp-error" role="alert">{error}</p>}
          <div className="pp-ask-actions">
            <button type="submit" className="btn primary" disabled={busy || (form.kind === "redo" && form.from === "version" && !form.basedOn)}>{busy ? "Sending…" : "Send request"}</button>
            <button type="button" className="btn" onClick={toggle}>Cancel</button>
          </div>
        </form>
      )}
      {list.length > 0 && (
        <ul className="pp-ask-list" aria-label="Requests to the agent" data-ask-list>
          {list.map((a) => (
            <li key={a.id} className={`pp-ask-item pp-ask-item--${a.state}`}>
              <span className={`review-chip pp-ask-state pp-ask-state--${a.state}`}>{ASK_STATE_LABEL[a.state]}</span>
              <span className="pp-ask-what mono">{formatRequest(a.asset)}</span>
              {a.asset?.baseVideo && <span className="muted small">from {a.asset.baseVideo}</span>}
              {a.note && <span className="muted small pp-ask-note">{a.note}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function BasedOn({ stems, value, onChange, label, required }: { stems: { variant: string; stem: string }[]; value: string; onChange: (v: string) => void; label: string; required?: boolean }) {
  return (
    <label className="pp-ask-based">
      {label}{" "}
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        {!required && <option value="">any (agent decides)</option>}
        {stems.map((s) => <option key={s.stem} value={s.stem}>{(s.variant || "text").toUpperCase()}</option>)}
      </select>
    </label>
  );
}
