import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import type { Comment, ScriptTarget, TimeSpan } from "@core/schema";
import { registerSelectionComment } from "../lib/script-selection";
import { objectTarget, selectionTarget, type RangeLike, type SelectionTarget } from "../lib/anchor";
import { targetKey, type ScriptCommentIndex } from "../lib/script-comments";
import type { ScriptView } from "../lib/script-view";
import type { HeightIndex } from "../lib/virtual";
import { CommentIcon } from "./icons";
import { ProposalView } from "./ProposalView";

/**
 * Commenting from the script (BL-038): the per-object Comment buttons and count badges, the floating
 * "Comment on selection" affordance (mouse selection, and the touch selection that long-press opens on iOS), and the
 * scroll + flash that a comment in the panel triggers on its object.
 */
export interface ScriptCommentsApi {
  index: ScriptCommentIndex;
  /** false when the review is locked: the buttons stay, and say why when pressed */
  editable: boolean;
  /** an older script version or the Original is shown: nothing here can start a comment */
  readOnly?: boolean;
  /** start composing a comment on `target`; `selection` is the span of selected transcript words */
  onComment: (target: ScriptTarget, selection?: TimeSpan | null) => void;
  /** show a comment in the panel */
  onFocusComment: (id: string) => void;
  /** target of a whole object, with its label and script version */
  target: (kind: Exclude<ScriptTarget["kind"], "text" | "transcript">, id: string) => ScriptTarget;
  /** BL-041: comments with a current script change proposal, by placement key (see lib/script-proposals); empty when readOnly */
  proposals: Map<string, Comment[]>;
  /** BL-041: Accept is offered (review not past delivery); never when readOnly */
  canAcceptProposals: boolean;
  /** BL-041: the reviewer accepts proposal `revision` of comment `id` */
  onAcceptProposal?: (id: string, revision: number) => void;
}

const Ctx = createContext<ScriptCommentsApi | null>(null);
export const ScriptCommentsProvider = ({ value, children }: { value: ScriptCommentsApi | null; children: ReactNode }) => <Ctx.Provider value={value}>{children}</Ctx.Provider>;
export const useScriptComments = () => useContext(Ctx);

export function buildApi(p: Omit<ScriptCommentsApi, "target"> & { view: ScriptView }): ScriptCommentsApi {
  return { ...p, target: (kind, id) => objectTarget(p.view.script, kind, id, p.view.auto) };
}

type ObjectKind = Exclude<ScriptTarget["kind"], "text" | "transcript">;

/** Badge (count of comments on the object, click = show them) + "Comment" button of one script object. */
export function ObjectActions({ kind, id, noun }: { kind: ObjectKind; id: string; noun: string }) {
  const ctx = useScriptComments();
  const cycle = useRef(0);
  if (!ctx) return null;
  const list = kind === "section" ? ctx.index.bySection.get(id) : ctx.index.byKey.get(targetKey(kind, id));
  const n = list?.length ?? 0;
  return (
    <span className="sp-actions">
      {n > 0 && (
        <button
          type="button" className="sp-badge" data-count={n}
          aria-label={`${n} comment${n === 1 ? "" : "s"} on this ${noun}: show`} title={`Show the comment${n === 1 ? "" : "s"}`}
          onClick={() => ctx.onFocusComment(list![cycle.current++ % n].id)}
        ><CommentIcon />{n}</button>
      )}
      {!ctx.readOnly && <button
        type="button" className={`sp-cbtn${ctx.editable ? "" : " locked"}`} data-comment-on={`${kind}:${id}`}
        aria-label={`Comment on this ${noun}`} title={ctx.editable ? `Comment on this ${noun}` : "Comments are locked for this review"}
        onClick={() => ctx.onComment(ctx.target(kind, id))}
      >Comment</button>}
    </span>
  );
}

/** BL-041: the proposals shown in place under one script object or text field (`k` = placement key). */
export function Proposals({ k }: { k: string }) {
  const ctx = useScriptComments();
  const list = ctx?.readOnly ? undefined : ctx?.proposals.get(k);
  if (!ctx || !list?.length) return null;
  return (
    <div className="sp-props" data-proposals-for={k}>
      {list.map((c) => (
        <ProposalView
          key={c.id} comment={c} where="script" canAccept={ctx.canAcceptProposals && !!ctx.onAcceptProposal}
          onAccept={ctx.onAcceptProposal} onShowComment={ctx.onFocusComment}
        />
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ selection ----

interface Pending { result: SelectionTarget; x: number; y: number }

const coarse = () => { try { return matchMedia("(pointer: coarse)").matches; } catch { return false; } };

/**
 * Floating "Comment on selection" button. It follows the current text selection inside the script scroller:
 * a fragment of the written script, or whole words of the transcript. On touch the system selection (long-press)
 * provides the handles and callout; the button sits below the selection so it does not fight the callout.
 * Pressing it must not collapse the selection first, and the target is captured when the selection settles.
 */
export function SelectionAffordance({ scroller, view }: { scroller: RefObject<HTMLDivElement | null>; view: ScriptView }) {
  const ctx = useScriptComments();
  const [pending, setPending] = useState<Pending | null>(null);
  const ref = useRef<Pending | null>(null);
  ref.current = pending;
  const timer = useRef(0);
  /** a press on the button is in flight: the selection collapsing under the finger must not unmount it first */
  const pressed = useRef(0);

  const measure = useCallback(() => {
    if (performance.now() - pressed.current < 800) return;
    const sc = scroller.current;
    const sel = window.getSelection();
    if (!sc || !sel || sel.rangeCount === 0 || sel.isCollapsed || sc.clientHeight === 0) { setPending(null); return; }
    const range = sel.getRangeAt(0);
    if (!sc.contains(range.commonAncestorContainer) && !sc.contains(range.startContainer)) { setPending(null); return; }
    const result = selectionTarget(range as unknown as RangeLike, view.words, view.script, view.auto);
    if (!result) { setPending(null); return; }
    const rects = range.getClientRects();
    const r = rects.length ? rects[rects.length - 1] : range.getBoundingClientRect();
    const box = sc.getBoundingClientRect();
    if (r.bottom < box.top || r.top > box.bottom) { setPending(null); return; }
    setPending({ result, x: Math.min(Math.max(r.right, box.left + 90), box.right - 8), y: coarse() ? r.bottom + 34 : r.bottom + 8 });
  }, [scroller, view]);

  useEffect(() => {
    const onChange = () => { window.clearTimeout(timer.current); timer.current = window.setTimeout(measure, 120); };
    document.addEventListener("selectionchange", onChange);
    const sc = scroller.current;
    sc?.addEventListener("scroll", onChange, { passive: true });
    return () => { document.removeEventListener("selectionchange", onChange); sc?.removeEventListener("scroll", onChange); window.clearTimeout(timer.current); };
  }, [measure, scroller]);

  const act = useCallback(() => {
    const p = ref.current;
    if (!p || !ctx || ctx.readOnly) return;
    window.getSelection()?.removeAllRanges();
    setPending(null);
    ctx.onComment(p.result.target, p.result.selection ?? null);
  }, [ctx]);

  // C comments on the selection (App's key handler asks here first; with nothing selected it comments at the playhead)
  useEffect(() => registerSelectionComment(() => {
    if (ctx?.readOnly) return false;
    const sc = scroller.current;
    const sel = window.getSelection();
    if (!sc || !ctx || !sel || sel.rangeCount === 0 || sel.isCollapsed || sc.clientHeight === 0) return false;
    const range = sel.getRangeAt(0);
    if (!sc.contains(range.commonAncestorContainer) && !sc.contains(range.startContainer)) return false;
    const result = selectionTarget(range as unknown as RangeLike, view.words, view.script, view.auto);
    if (!result) return false;
    sel.removeAllRanges();
    setPending(null);
    ctx.onComment(result.target, result.selection ?? null);
    return true;
  }), [ctx, scroller, view]);

  if (!pending || !ctx || ctx.readOnly) return null;
  const { result, x, y } = pending;
  const width = typeof window === "undefined" ? 1000 : window.innerWidth;
  return createPortal(
    <div className="sp-selbar" role="group" aria-label="Selection" style={{ left: Math.min(x, width - 12), top: y }}>
      <button
        type="button" className={`btn small primary sp-selbtn${ctx.editable ? "" : " locked"}`}
        onPointerDown={(e) => { pressed.current = performance.now(); if (e.pointerType === "mouse") e.preventDefault(); }}
        onMouseDown={(e) => e.preventDefault()}
        onClick={act}
      >
        <CommentIcon />Comment on selection
      </button>
      {result.clipped && <span className="sp-selnote">Cut to where it starts</span>}
    </div>,
    document.body,
  );
}

// ---------------------------------------------------------------- focus + flash ----

/** What the pane should bring into view: a comment's object (`n` changes on every request, even for the same comment). */
export interface ScriptFocus { n: number; commentId: string; target: ScriptTarget; time?: TimeSpan | null }

const FLASH_MS = 1600;

/** Scroll to the object (or fragment) of a comment and flash it; opens a folded section/direction that holds it. */
export function useScriptFocus(p: {
  focus: ScriptFocus | null | undefined;
  view: ScriptView;
  scroller: RefObject<HTMLDivElement | null>;
  heights: HeightIndex;
  scrollToY: (y: number) => void;
  /** pause following the playhead: the seek that comes with focusing must not drag the pane away */
  hold: () => void;
}) {
  const { focus, view, scroller, heights, scrollToY, hold } = p;
  const last = useRef(0);
  useEffect(() => {
    if (!focus || focus.n === last.current) return;
    const sc = scroller.current;
    if (!sc || sc.clientHeight === 0) return; // hidden tab: the next focus request is the one that counts
    last.current = focus.n;
    const t = focus.target;
    let row = view.targets.get(targetKey(t.kind, t.id));
    if (t.kind === "transcript" && focus.time) {
      const gi = wordAt(view, focus.time.start);
      if (gi >= 0) row = view.words.row[gi];
    }
    if (row == null) return;
    hold();
    const id = focus.commentId;
    const find = (): HTMLElement | null =>
      sc.querySelector<HTMLElement>(`[data-cids~="${CSS.escape(id)}"]`) ??
      sc.querySelector<HTMLElement>(
        t.kind === "text"
          ? `[data-target-kind="text"][data-target-id="${CSS.escape(t.id)}"][data-target-field="${t.field ?? ""}"]`
          : t.kind === "transcript"
            ? `[data-target-kind="section"][data-target-id="${CSS.escape(t.id)}"]`
            : `[data-target-kind="${t.kind}"][data-target-id="${CSS.escape(t.id)}"]`,
      );
    let tries = 0, done = false, flashTimer = 0;
    const timers: number[] = [];
    const settle = () => {
      if (done) return;
      const el = find();
      if (!el) {
        if (tries++ < 8) { if (tries === 1) scrollToY(heights.offsetOf(row!) - sc.clientHeight * 0.3); timers.push(window.setTimeout(settle, 90)); }
        return;
      }
      let d: HTMLDetailsElement | null = el.closest("details");
      while (d) { if (!d.open) d.open = true; d = d.parentElement?.closest("details") ?? null; }
      const box = sc.getBoundingClientRect(), r = el.getBoundingClientRect();
      if (r.top < box.top + sc.clientHeight * 0.1 || r.bottom > box.top + sc.clientHeight * 0.8) scrollToY(sc.scrollTop + (r.top - box.top) - sc.clientHeight * 0.3);
      const els = [...sc.querySelectorAll<HTMLElement>(`[data-cids~="${CSS.escape(id)}"]`)];
      const flash = els.length ? els : [el];
      flash.forEach((x) => x.classList.add("sp-flash"));
      flashTimer = window.setTimeout(() => flash.forEach((x) => x.classList.remove("sp-flash")), FLASH_MS);
      done = true;
    };
    settle();
    return () => { done = true; timers.forEach((x) => window.clearTimeout(x)); window.clearTimeout(flashTimer); sc.querySelectorAll(".sp-flash").forEach((x) => x.classList.remove("sp-flash")); };
  }, [focus, view, scroller, heights, scrollToY, hold]);
}

/** Display index of the transcript word that starts at `t` (±5 ms), else the last word starting before it; -1 if none. */
export function wordAt(view: ScriptView, t: number): number {
  const w = view.words;
  let best = -1, bestD = Infinity;
  for (let gi = 0; gi < w.text.length; gi++) {
    const d = Math.abs(w.start[gi] - t);
    if (d < bestD) { bestD = d; best = gi; }
  }
  return best;
}

