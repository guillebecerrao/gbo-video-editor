/**
 * BL-168 — what changed since the previous version, in the time of the version being watched. Pure, no I/O.
 *
 * Both versions become a "round shape": pieces (stretches of a source, with a layout key) and graphics (anything with
 * an id drawn over them). A frozen timeline gives its primary cuts (key "") and the items of its other tracks; a live
 * round manifest gives its video layers (key = box + crop) and its clips and images.
 *
 * - an edge (a piece starting or ending) is a change when what is on screen just before and just after it does not
 *   match any moment of the previous version: trims, reorders, a moved start, a trimmed end;
 * - source the previous version did not use is new material; the same source in another box is a layout change;
 * - a graphic is matched by id (or by type + text at the position carried through the source) and is a change when it
 *   is new, moved beyond what its cut moved it, longer or shorter, or different (text, box, file); a removed one marks
 *   where it would be now.
 */
import type { Timeline } from "./schema.js";
import { primaryCuts } from "./remap.js";

export interface RoundPiece { name: string; key: string; start: number; end: number; srcStart: number; srcEnd: number }
export interface RoundGraphic { id: string; type: string; label: string; start: number; end: number; sig: string }
export interface RoundShape { duration: number; pieces: RoundPiece[]; graphics: RoundGraphic[] }
export type ChangeKind = "cut" | "layout" | "graphic";
export interface ChangeSpan { start: number; end: number; kinds: ChangeKind[]; notes: string[] }
export interface RoundChanges { before: number; after: number; spans: ChangeSpan[] }
/** GET /api/reviews/:rid/changes and GET /api/live/changes */
export interface RoundChangesView extends Partial<RoundChanges> {
  /** the previous version's name; null = none found */
  previous: string | null;
  reason?: "no_previous" | "no_timeline";
  spans: ChangeSpan[];
}

const LIMIT = 10_000;
const EPS = 0.01;
const TOL = 0.05;
const EDGE = 0.5;
const MERGE_GAP = 0.25;
const MAX_SPANS = 1000;
const NOT_GRAPHICS = new Set(["word", "speaker", "transition", "range", "cut"]);
const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** The shape of a frozen timeline: its primary cuts and the items of its other tracks that are graphics. */
export function shapeOfTimeline(tl: Timeline): RoundShape {
  const cuts = primaryCuts(tl) ?? [];
  const cutItems = new Set(cuts.map((c) => c.item));
  const pieces = cuts.slice(0, LIMIT).map((c) => ({ name: c.name, key: "", start: c.start, end: c.end, srcStart: c.srcStart, srcEnd: c.srcEnd }));
  const graphics: RoundGraphic[] = [];
  for (const t of tl.tracks) {
    if (t.id === "words" || t.id.startsWith("speaker-")) continue;
    for (const i of t.items) {
      if (cutItems.has(i) || NOT_GRAPHICS.has(i.type) || graphics.length >= LIMIT) continue;
      graphics.push({ id: `${t.id}/${i.id}`, type: i.type, label: i.label ?? "", start: i.start, end: i.end ?? i.start, sig: i.meta ? JSON.stringify(i.meta) : "" });
    }
  }
  const last = pieces.reduce((m, p) => Math.max(m, p.end), 0);
  return { duration: tl.duration ?? last, pieces, graphics };
}

const rate = (p: RoundPiece) => (p.end > p.start ? (p.srcEnd - p.srcStart) / (p.end - p.start) : 1);
const srcAt = (p: RoundPiece, t: number) => p.srcStart + (t - p.start) * rate(p);
const outAt = (p: RoundPiece, s: number) => p.start + (s - p.srcStart) / rate(p);
const holds = (p: RoundPiece, s: number) => s >= p.srcStart - TOL && s <= p.srcEnd + TOL;

interface Seen { name: string; key: string; src: number }
function stateAt(shape: RoundShape, t: number): Seen[] {
  if (t < 0 || t > shape.duration) return [];
  return shape.pieces.filter((p) => p.start <= t && t < p.end).map((p) => ({ name: p.name, key: p.key, src: srcAt(p, t) }));
}
function sameState(a: Seen[], b: Seen[], keyed = true): boolean {
  if (a.length !== b.length) return false;
  const left = [...b];
  for (const x of a) {
    const i = left.findIndex((y) => y.name === x.name && (!keyed || y.key === x.key) && Math.abs(y.src - x.src) <= TOL);
    if (i < 0) return false;
    left.splice(i, 1);
  }
  return true;
}

/** Was the edge at `t` of `cur` already somewhere in `prev`? */
function edgeKnown(prev: RoundShape, cur: RoundShape, t: number, L: Seen[], R: Seen[]): boolean {
  for (const q of cur.pieces) {
    if (q.start - EPS > t || q.end + EPS < t) continue;
    const s = srcAt(q, t);
    for (const p of prev.pieces) {
      if (p.name !== q.name || p.key !== q.key || !holds(p, s)) continue;
      const T = outAt(p, s);
      if (sameState(stateAt(prev, T - EPS), L) && sameState(stateAt(prev, T + EPS), R)) return true;
    }
  }
  // the very start and the very end of both versions
  return (!L.length && !R.length) || (!L.length && sameState(stateAt(prev, EPS), R)) || (!R.length && sameState(stateAt(prev, prev.duration - EPS), L));
}

/** Parts of [a, b] not covered by `cover` (sorted, merged). */
function uncovered(a: number, b: number, cover: [number, number][]): [number, number][] {
  const out: [number, number][] = [];
  let at = a;
  for (const [s, e] of cover.sort((x, y) => x[0] - y[0])) {
    if (e <= at) continue;
    if (s > b) break;
    if (s - at > TOL) out.push([at, s]);
    at = Math.max(at, e);
  }
  if (b - at > TOL) out.push([at, b]);
  return out;
}

/** Where a moment of `prev` is now, through the source; null when its material is gone. */
function carry(prev: RoundShape, cur: RoundShape, T: number): number | null {
  for (const p of prev.pieces) {
    if (p.start > T + EPS || p.end < T - EPS) continue;
    const s = srcAt(p, T);
    const same = cur.pieces.filter((q) => q.name === p.name && holds(q, s));
    const q = same.find((x) => x.key === p.key) ?? same[0];
    if (q) return outAt(q, s);
  }
  return null;
}

export function diffRounds(prev: RoundShape, cur: RoundShape): RoundChanges {
  const spans: ChangeSpan[] = [];
  const add = (start: number, end: number, kind: ChangeKind, note: string) => {
    const s = Math.max(0, start), e = Math.min(cur.duration, Math.max(end, start));
    if (e >= s) spans.push({ start: r3(s), end: r3(e), kinds: [kind], notes: [note] });
  };

  // edges
  const times = [...new Set(cur.pieces.flatMap((p) => [r3(p.start), r3(p.end)]))].sort((a, b) => a - b);
  for (const t of times) {
    const L = stateAt(cur, t - EPS), R = stateAt(cur, t + EPS);
    if (sameState(L, R)) continue; // continuous: not a visible edge
    if (edgeKnown(prev, cur, t, L, R)) continue;
    const layout = L.length > 0 && sameState(L, R, false);
    add(t - EDGE, t + EDGE, layout ? "layout" : "cut", layout ? "layout changed" : "cut changed");
  }

  // new material and layout
  for (const q of cur.pieces) {
    const same = prev.pieces.filter((p) => p.name === q.name);
    const toOut = (s: number) => outAt(q, s);
    for (const [s, e] of uncovered(q.srcStart, q.srcEnd, same.map((p) => [p.srcStart, p.srcEnd]))) add(toOut(s), toOut(e), "cut", "new material");
    const keyed = same.filter((p) => p.key === q.key).map((p) => [p.srcStart, p.srcEnd] as [number, number]);
    const covered = same.map((p) => [p.srcStart, p.srcEnd] as [number, number]);
    for (const [s, e] of uncovered(q.srcStart, q.srcEnd, keyed)) {
      for (const [a, b] of covered) if (Math.min(e, b) - Math.max(s, a) > TOL) add(toOut(Math.max(s, a)), toOut(Math.min(e, b)), "layout", "layout changed");
    }
  }

  // graphics
  const byId = new Map(prev.graphics.map((g) => [g.id, g]));
  const byText = new Map<string, RoundGraphic[]>();
  for (const g of prev.graphics) byText.set(`${g.type}\u0000${g.label}`, [...(byText.get(`${g.type}\u0000${g.label}`) ?? []), g]);
  const used = new Set<RoundGraphic>();
  const where = (g: RoundGraphic) => carry(prev, cur, g.start) ?? g.start;
  const differs = (p: RoundGraphic, c: RoundGraphic) => {
    if (p.label !== c.label || p.sig !== c.sig) return "changed";
    if (Math.abs(where(p) - c.start) > TOL) return "moved";
    if (Math.abs(p.end - p.start - (c.end - c.start)) > TOL) return "changed";
    return null;
  };
  const name = (g: RoundGraphic) => `${g.type}${g.label ? ` ${g.label.slice(0, 40)}` : ""}`;
  for (const c of cur.graphics) {
    const p = byId.get(c.id);
    const same = p && p.type === c.type ? p : undefined;
    if (same && !differs(same, c)) { used.add(same); continue; }
    const twin = (byText.get(`${c.type}\u0000${c.label}`) ?? []).find((g) => !used.has(g) && !differs(g, c));
    if (twin) { used.add(twin); continue; }
    if (same) { used.add(same); add(c.start, c.end, "graphic", `${name(c)} ${differs(same, c)}`); }
    else add(c.start, c.end, "graphic", `${name(c)} new`);
  }
  for (const p of prev.graphics) {
    if (used.has(p)) continue;
    const at = carry(prev, cur, p.start);
    if (at != null) add(at, at + Math.min(1, Math.max(0, p.end - p.start)), "graphic", `${name(p)} removed`);
  }

  return { before: r3(prev.duration), after: r3(cur.duration), spans: merge(spans) };
}

function merge(spans: ChangeSpan[]): ChangeSpan[] {
  const out: ChangeSpan[] = [];
  for (const s of spans.sort((a, b) => a.start - b.start || a.end - b.end)) {
    const last = out[out.length - 1];
    if (last && s.start <= last.end + MERGE_GAP) {
      last.end = Math.max(last.end, s.end);
      for (const k of s.kinds) if (!last.kinds.includes(k)) last.kinds.push(k);
      for (const n of s.notes) if (!last.notes.includes(n) && last.notes.length < 4) last.notes.push(n);
    } else out.push({ ...s, kinds: [...s.kinds], notes: [...s.notes] });
  }
  return out.slice(0, MAX_SPANS);
}
