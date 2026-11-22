/**
 * "Ask the agent" (EP-005 R5, SPEC §6, PROTOCOL §11) — option A only. Frameback writes a request file in the project
 * (`contexto/pedidos/<iso>_<kind>.md`); the human opens the agent session himself. There is NO button that runs or
 * starts anything here: after sending, the sheet shows what to paste into the session. The state of each request is
 * what the agent wrote back in `<request>.status.json` (pending / taken / done / declined), read by the server.
 *
 * `AgentRequestsBar` is the entry point the project frame hosts (Files section); owner / local only: it asks /api/me and
 * renders nothing without `request.create`.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { AgentRequestKind, AgentRequestView, AgentRequestsResponse, FileEntry } from "@core/api";
import { api } from "../api/client";
import { BASE_PIECES } from "../lib/projectName";
import { KIND_LABELS, MAX_REFS, MAX_TEXT_BYTES, STATE_LABELS, sessionPrompt, summarize, textBytes } from "../lib/agentRequests";
import { Modal } from "./Modal";

const POLL_MS = 20_000;

/** The project's requests, re-read every 20 s while the page is visible. */
function useRequests(projectPath: string, enabled: boolean) {
  const [data, setData] = useState<AgentRequestsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(() => {
    if (!enabled) return Promise.resolve();
    return api.agentRequests(projectPath).then(
      (d) => { setData(d); setError(null); },
      (e: Error) => setError(e.message),
    );
  }, [projectPath, enabled]);
  useEffect(() => {
    if (!enabled) return;
    void reload();
    const t = setInterval(() => { if (document.visibilityState === "visible") void reload(); }, POLL_MS);
    return () => clearInterval(t);
  }, [reload, enabled]);
  return { data, error, reload };
}

export function AgentRequestsBar({ projectPath }: { projectPath: string }) {
  const [allowed, setAllowed] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let live = true;
    api.me().then((me) => live && setAllowed(me.capabilities.includes("request.create")), () => live && setAllowed(false));
    return () => { live = false; };
  }, []);
  const { data, reload } = useRequests(projectPath, allowed);
  const close = useCallback(() => { setOpen(false); void reload(); }, [reload]);
  if (!allowed) return null;
  const summary = summarize(data?.requests ?? []);
  return (
    <div className="agent-bar">
      <span className="agent-bar-text">
        <strong>Agent</strong>
        <span className="muted">{summary || "Leave a request for the next agent session"}</span>
      </span>
      <button type="button" className="btn primary small agent-bar-btn" onClick={() => setOpen(true)}>Ask the agent</button>
      {open && <RequestSheet projectPath={projectPath} initial={data} onClose={close} />}
    </div>
  );
}

interface RequestSheetProps {
  projectPath: string;
  initial: AgentRequestsResponse | null;
  onClose: () => void;
}

export function RequestSheet({ projectPath, initial, onClose }: RequestSheetProps) {
  const { data: fresh, reload } = useRequests(projectPath, true);
  const data = fresh ?? initial;
  const dir = data?.dir ?? "contexto/pedidos";
  const contextDir = dir.replace(/\/[^/]+$/, "") || "contexto";
  const [kind, setKind] = useState<AgentRequestKind>("first-version");
  const [text, setText] = useState("");
  const [pieces, setPieces] = useState<string[]>([]);
  const [projectPieces, setProjectPieces] = useState<string[]>([]);
  const [refs, setRefs] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<AgentRequestView | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (error) errorRef.current?.scrollIntoView({ block: "center" }); }, [error]);
  // the form was scrolled down to its button: show the confirmation from the top
  useEffect(() => { if (sent) sentRef.current?.closest(".modal")?.scrollTo({ top: 0 }); }, [sent]);
  useEffect(() => {
    let live = true;
    api.project(projectPath).then((d) => live && setProjectPieces(d.pieces.map((p) => p.id)), () => {});
    return () => { live = false; };
  }, [projectPath]);

  const bytes = textBytes(text);
  const ready = bytes > 0 && bytes <= MAX_TEXT_BYTES && !busy;
  const allPieces = [...new Set([...BASE_PIECES, ...projectPieces, ...pieces])];

  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await api.createAgentRequest({ path: projectPath, kind, text, ...(refs.length ? { refs } : {}), ...(pieces.length ? { pieces } : {}) });
      setSent(r);
      void reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Cannot save the request.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Ask the agent" onClose={onClose} wide>
      {sent ? (
        <div className="modal-body agent-req" ref={sentRef}>
          <div className="banner success" role="status"><span>Request saved in the project. The agent takes it in its next session.</span></div>
          <code className="np-path">{sent.file}</code>
          <HowToStart projectPath={projectPath} dir={dir} />
          <RequestList list={data?.requests ?? [sent]} />
          <footer className="modal-foot np-foot">
            <button type="button" className="btn" onClick={() => { setSent(null); setText(""); setRefs([]); setPieces([]); }}>Another request</button>
            <button type="button" className="btn primary" onClick={onClose}>Done</button>
          </footer>
        </div>
      ) : (
        <form className="modal-body agent-req" onSubmit={(e) => { e.preventDefault(); if (ready) void send(); }}>
          <p className="muted small agent-req-lead">
            Frameback saves your request as a file in <code>{dir}/</code>. It does not start the agent: you open the session yourself and it picks the request up.
          </p>
          <section className="np-step">
            <h3>What do you need?</h3>
            <div className="np-pieces" role="radiogroup" aria-label="Kind of request">
              {(Object.keys(KIND_LABELS) as AgentRequestKind[]).map((k) => (
                <button key={k} type="button" role="radio" className="np-chip agent-kind" aria-checked={kind === k} aria-pressed={kind === k} onClick={() => setKind(k)}>{KIND_LABELS[k]}</button>
              ))}
            </div>
          </section>
          <section className="np-step">
            <h3>For which pieces <small className="muted">optional</small></h3>
            <div className="np-pieces" role="group" aria-label="Pieces">
              {allPieces.map((id) => (
                <button key={id} type="button" className="np-chip" aria-pressed={pieces.includes(id)} onClick={() => setPieces((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))}>{id}</button>
              ))}
            </div>
          </section>
          <section className="np-step">
            <label className="agent-text">
              <h3>Tell the agent</h3>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder="e.g. A 30 s reel from the street interview: hook in the first 2 s, captions, end with the question." />
            </label>
            <span className={`small ${bytes > MAX_TEXT_BYTES ? "agent-over" : "muted"}`} aria-live="polite">
              {bytes > MAX_TEXT_BYTES ? `Too long: ${Math.ceil(bytes / 1024)} KB of 16 KB` : `${bytes.toLocaleString()} / ${MAX_TEXT_BYTES.toLocaleString()} bytes`}
            </span>
          </section>
          <RefPicker projectPath={projectPath} contextDir={contextDir} value={refs} onChange={setRefs} />
          {error && <div className="warn-box" role="alert" ref={errorRef}>{error}</div>}
          {data && data.requests.length > 0 && (
            <details className="agent-past">
              <summary>Earlier requests ({data.requests.length})</summary>
              <HowToStart projectPath={projectPath} dir={dir} />
              <RequestList list={data.requests} />
            </details>
          )}
          <footer className="modal-foot np-foot">
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary" disabled={!ready}>{busy ? "Saving…" : "Save request"}</button>
          </footer>
        </form>
      )}
    </Modal>
  );
}

/** What to paste in the agent session (copyable). No button here starts anything. */
function HowToStart({ projectPath, dir }: { projectPath: string; dir: string }) {
  const text = sessionPrompt(projectPath, dir);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLPreElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // no clipboard (http on a phone): select the text so the user can copy it
      const sel = window.getSelection();
      if (sel && ref.current) { const range = document.createRange(); range.selectNodeContents(ref.current); sel.removeAllRanges(); sel.addRange(range); }
    }
  };
  return (
    <section className="agent-howto" aria-label="How to start the agent session">
      <h3>Start the session yourself</h3>
      <p className="muted small">On the Mac (or with Remote Control), open your agent in this project folder and paste:</p>
      <pre ref={ref} className="agent-prompt">{text}</pre>
      <button type="button" className="btn small" onClick={() => void copy()}>{copied ? "Copied" : "Copy text"}</button>
    </section>
  );
}

function when(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function RequestList({ list }: { list: AgentRequestView[] }) {
  return (
    <ul className="agent-list">
      {list.map((r) => (
        <li key={r.id} className="agent-item">
          <div className="agent-item-head">
            <strong>{KIND_LABELS[r.kind]}</strong>
            <span className={`review-chip agent-state agent-state--${r.state}`}>{STATE_LABELS[r.state]}</span>
            <span className="muted small">{when(r.created)}</span>
          </div>
          {r.pieces.length > 0 && <span className="muted small">{r.pieces.join(", ")}</span>}
          <p className="agent-item-text">{r.text}{r.textTruncated ? "…" : ""}</p>
          {r.note && <p className="small agent-note"><span className="muted">{r.agent ?? "Agent"}{r.stateAt ? ` · ${when(r.stateAt)}` : ""}:</span> {r.note}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Files of raw/ and the context folder the agent should read first (top level of each, as the server lists them). */
function RefPicker({ projectPath, contextDir, value, onChange }: { projectPath: string; contextDir: string; value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const [lists, setLists] = useState<{ dir: string; entries: FileEntry[] }[] | null>(null);
  useEffect(() => {
    if (!open || lists) return;
    let live = true;
    void Promise.all(
      ["raw", contextDir].map((d) => api.projectFiles(projectPath, d).then((r) => ({ dir: d, entries: r.entries.filter((e) => !(d === contextDir && e.name === "pedidos")).slice(0, 60) }), () => ({ dir: d, entries: [] as FileEntry[] }))),
    ).then((l) => live && setLists(l));
    return () => { live = false; };
  }, [open, lists, projectPath, contextDir]);
  const toggle = (p: string) => onChange(value.includes(p) ? value.filter((x) => x !== p) : value.length >= MAX_REFS ? value : [...value, p]);
  return (
    <details className="agent-refs" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary>Files to read first {value.length ? `(${value.length})` : <small className="muted">optional</small>}</summary>
      {!lists ? (
        <p className="muted small">Loading…</p>
      ) : (
        lists.map((l) => (
          <fieldset key={l.dir} className="agent-ref-group">
            <legend><code>{l.dir}/</code></legend>
            {l.entries.length === 0 ? (
              <p className="muted small">Nothing here yet.</p>
            ) : (
              l.entries.map((e) => (
                <label key={e.path} className="agent-ref">
                  <input type="checkbox" checked={value.includes(e.path)} onChange={() => toggle(e.path)} disabled={!value.includes(e.path) && value.length >= MAX_REFS} />
                  <span className="agent-ref-name">{e.name}{e.type === "dir" ? "/" : ""}</span>
                </label>
              ))
            )}
          </fieldset>
        ))
      )}
    </details>
  );
}
