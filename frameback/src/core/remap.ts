/**
 * Remap comment anchors from one version's timeline to the next, through SOURCE time.
 *
 * A re-cut keeps pieces of the same source media but moves them in output time. Output time t in the old version
 * is resolved to (source name, source time) via the old primary cut item containing t, then located in the new
 * timeline's cut items that reference the same source range. Pure functions, no I/O.
 *
 * Primary track: the track with id `cuts` if it has `range` items carrying `source`; otherwise the first track
 * that has such items. Both the EDL adapter and the gbo-video sidecar name it `cuts`.
 */
import type { Anchor, Script, Timeline, TimelineItem, TimeSpan } from "./schema.js";
import { findTarget, resolveTargetTime, sectionAt } from "./script.js";

export type RemapMethod = "source" | "identity" | "target";
export type RemapStatus = "exact" | "clamped" | "lost";
export interface RemapInfo {
  method: RemapMethod;
  status: RemapStatus;
}
export interface MappedTime extends RemapInfo {
  time: number;
}
export interface MappedSpan extends RemapInfo {
  time: TimeSpan;
}
export interface SourceHint {
  name: string;
  time: number;
}

const EPS = 1e-3;
const r3 = (n: number) => Math.round(n * 1000) / 1000;

interface Cut {
  index: number;
  item: TimelineItem;
  name: string;
  srcStart: number;
  srcEnd: number;
  start: number;
  end: number;
  /** source seconds per second of output (BL-171: a piece delivered at 1.2× uses 1.2) */
  rate: number;
}

/** The rate of a cut from its two lengths; lengths that only differ by rounding are normal speed. */
const rateOf = (srcLen: number, outLen: number) => (srcLen > 0 && Math.abs(srcLen - outLen) > 0.005 + outLen * 0.001 ? srcLen / outLen : 1);

/** The primary cuts of a timeline in output order, or null when it has no source info. */
export function primaryCuts(tl: Timeline | null | undefined): Cut[] | null {
  if (!tl) return null;
  // BL-118: in the `cuts` track every item that carries `source` is a cut, whatever its type (`range` from video-use,
  // `cut` from other producers); elsewhere only `range` items count, as before
  const placed = (i: TimelineItem) => !!i.source && i.end != null && i.end > i.start;
  const usable = (items: TimelineItem[], anyType: boolean) => items.filter((i) => placed(i) && (anyType || i.type === "range"));
  const cutsTrack = tl.tracks.find((t) => t.id === "cuts" && usable(t.items, true).length > 0);
  const track = cutsTrack ?? tl.tracks.find((t) => usable(t.items, false).length > 0);
  if (!track) return null;
  return usable(track.items, track === cutsTrack)
    .sort((a, b) => a.start - b.start)
    .map((item, index) => {
      const dur = item.end! - item.start;
      const srcEnd = item.source!.end ?? item.source!.start + dur;
      return {
        index,
        item,
        name: item.source!.name,
        srcStart: item.source!.start,
        srcEnd,
        start: item.start,
        end: item.end!,
        rate: rateOf(srcEnd - item.source!.start, dur),
      };
    });
}

const toOut = (cut: Cut, srcT: number) => cut.start + (srcT - cut.srcStart) / cut.rate;
const toSrc = (cut: Cut, t: number) => cut.srcStart + (t - cut.start) * cut.rate;
const containsSrc = (cut: Cut, srcT: number) => srcT >= cut.srcStart - EPS && srcT <= cut.srcEnd + EPS;

function locate(cuts: Cut[], t: number): Cut | null {
  for (const c of cuts) if (t >= c.start - EPS && t < c.end - EPS) return c;
  // a point exactly on the last end still belongs to the last cut
  const last = cuts[cuts.length - 1];
  return last && Math.abs(t - last.end) <= EPS ? last : null;
}

/** The source moment on screen at output time `t` of a timeline (`anchor.source`), or null outside its cuts. */
export function sourceAt(tl: Timeline | null | undefined, t: number): SourceHint | null {
  const cuts = primaryCuts(tl);
  const c = cuts ? locate(cuts, t) : null;
  return c ? { name: c.name, time: r3(toSrc(c, t)) } : null;
}

/** Candidates are ordered by closeness to the original position (cut index, then output time). */
function nearestBy<T extends { c: Cut }>(list: T[], from: Cut | null, fromT: number): T | null {
  if (list.length === 0) return null;
  const rank = (x: T) => [from ? Math.abs(x.c.index - from.index) : 0, Math.abs(x.c.start - (from?.start ?? fromT))];
  return [...list].sort((a, b) => {
    const ra = rank(a), rb = rank(b);
    return ra[0] - rb[0] || ra[1] - rb[1];
  })[0];
}

interface Piece {
  /** new-timeline output interval */
  from: number;
  to: number;
  /** length of source covered */
  len: number;
}

/** Where the source range [a, b] of `name` lives in the new cuts (best candidate near the original position). */
function findPiece(newCuts: Cut[], name: string, a: number, b: number, near: Cut | null, nearT: number): Piece | null {
  const cands = newCuts
    .filter((c) => c.name === name)
    .map((c) => ({ c, lo: Math.max(a, c.srcStart), hi: Math.min(b, c.srcEnd) }))
    .filter((x) => x.hi - x.lo > EPS);
  const best = nearestBy(cands, near, nearT);
  if (!best) return null;
  return { from: toOut(best.c, best.lo), to: toOut(best.c, best.hi), len: best.hi - best.lo };
}

/** Time in the new timeline closest to a lost moment: the end of the nearest surviving earlier content, else the start of later content. */
function neighbour(oldCuts: Cut[], newCuts: Cut[], lost: Cut | null, t: number): number {
  const others = oldCuts.filter((c) => c !== lost);
  const before = others.filter((c) => c.end <= t + EPS).sort((a, b) => b.end - a.end);
  const after = others.filter((c) => c.start >= t - EPS).sort((a, b) => a.start - b.start);
  for (const c of before) {
    const p = findPiece(newCuts, c.name, c.srcStart, c.srcEnd, c, c.start);
    if (p) return r3(p.to);
  }
  for (const c of after) {
    const p = findPiece(newCuts, c.name, c.srcStart, c.srcEnd, c, c.start);
    if (p) return r3(p.from);
  }
  return 0;
}

/** The shortest stay on a card that shrank: about a frame, so a moment does not land on the cut that follows it. */
const MIN_STAY = 0.04;

/**
 * A stretch no cut covers (a title card) has no source to go through: it keeps its distance to the nearer edge of the
 * neighbouring cuts, inside the gap the new version has there. Null when a cut covers any of it.
 */
function inGap(oldCuts: Cut[], newCuts: Cut[], newDuration: number | null | undefined, s: number, e: number): MappedSpan | null {
  if (locate(oldCuts, s) || oldCuts.some((c) => Math.min(e, c.end) - Math.max(s, c.start) > EPS)) return null;
  const survives = (c: Cut) => findPiece(newCuts, c.name, c.srcStart, c.srcEnd, c, c.start);
  const first = (list: Cut[]) => {
    for (const cut of list) {
      const piece = survives(cut);
      if (piece) return { cut, piece };
    }
    return null;
  };
  const prev = first(oldCuts.filter((c) => c.end <= s + EPS).reverse());
  const next = first(oldCuts.filter((c) => c.start >= e - EPS));
  if (!prev && !next) return null;
  const onPrev = !!prev && (!next || s - prev.cut.end <= next.cut.start - s);
  const at = onPrev ? prev!.piece.to + (s - prev!.cut.end) : next!.piece.from - (next!.cut.start - s);
  const edge = onPrev ? prev!.piece.to : next!.piece.from;
  const lo = onPrev ? edge : Math.max(0, ...newCuts.filter((c) => c.end <= edge + EPS).map((c) => c.end));
  const hi = onPrev ? Math.min(newDuration ?? Infinity, ...newCuts.filter((c) => c.start >= edge - EPS).map((c) => c.start)) : edge;
  const len = e - s;
  const start = Math.min(Math.max(at, lo), Math.max(lo, hi - Math.max(len, MIN_STAY)));
  const end = Math.min(start + len, Math.max(hi, start));
  // exact: there is still a card, nothing of the span was lost, and it sits at its distance (or did not move at all)
  const whole = hi - lo > EPS && end - start >= len - EPS;
  const kept = whole && (Math.abs(start - at) <= EPS || Math.abs(start - s) <= EPS);
  return { time: len > EPS ? { start: r3(start), end: r3(end) } : { start: r3(start) }, method: "source", status: kept ? "exact" : "clamped" };
}

const identity = (t: number): MappedTime => ({ time: t, method: "identity", status: "exact" });

/**
 * Map one output time of the old timeline to the new timeline. `hint` is the comment's stored `anchor.source`, used
 * only when the old cuts cannot say what was at `t` (BL-171: stored values may have ignored the speed).
 */
export function mapTime(oldTl: Timeline | null | undefined, newTl: Timeline | null | undefined, t: number, hint?: SourceHint | null): MappedTime {
  const oldCuts = primaryCuts(oldTl);
  const newCuts = primaryCuts(newTl);
  if (!newCuts || (!oldCuts && !hint)) return identity(t);
  const gap = oldCuts && !hint ? inGap(oldCuts, newCuts, newTl!.duration, t, t) : null;
  if (gap) return { time: gap.time.start, method: gap.method, status: gap.status };
  const from = oldCuts ? locate(oldCuts, t) : null;
  const key = from ? { name: from.name, time: toSrc(from, t) } : hint;
  const lost = (): MappedTime => ({ time: oldCuts ? neighbour(oldCuts, newCuts, from, t) : t, method: "source", status: "lost" });
  if (!key) return lost();
  const best = nearestBy(newCuts.filter((c) => c.name === key.name && containsSrc(c, key.time)).map((c) => ({ c })), from, t);
  if (!best) return lost();
  return { time: r3(Math.max(best.c.start, toOut(best.c, key.time))), method: "source", status: "exact" };
}

/** Map a time span. Parts of the span that were cut are dropped (`clamped`); if nothing survives the result is `lost`. */
export function mapSpan(oldTl: Timeline | null | undefined, newTl: Timeline | null | undefined, span: TimeSpan, hint?: SourceHint | null): MappedSpan {
  const s = span.start;
  const e = span.end;
  if (e == null || e <= s + EPS) {
    const m = mapTime(oldTl, newTl, s, hint);
    return { time: { start: m.time }, method: m.method, status: m.status };
  }
  const oldCuts = primaryCuts(oldTl);
  const newCuts = primaryCuts(newTl);
  if (!newCuts || (!oldCuts && !hint)) return { time: { start: s, end: e }, method: "identity", status: "exact" };

  const gap = oldCuts && !hint ? inGap(oldCuts, newCuts, newTl!.duration, s, e) : null;
  if (gap) return gap;

  // pieces of source covered by the span, in old output order
  const src: { name: string; a: number; b: number; cut: Cut | null }[] = [];
  if (oldCuts) {
    for (const c of oldCuts) {
      const lo = Math.max(s, c.start), hi = Math.min(e, c.end);
      if (hi - lo > EPS) src.push({ name: c.name, a: toSrc(c, lo), b: toSrc(c, hi), cut: c });
    }
  } else if (hint) {
    const rate = newCuts.find((c) => c.name === hint.name && containsSrc(c, hint.time))?.rate ?? 1;
    src.push({ name: hint.name, a: hint.time, b: hint.time + (e - s) * rate, cut: null });
  }

  const pieces: Piece[] = [];
  /** seconds of the OLD version that survive */
  let covered = 0;
  for (const x of src) {
    const p = findPiece(newCuts, x.name, x.a, x.b, x.cut, s);
    if (p) {
      pieces.push(p);
      covered += p.len / (x.cut?.rate ?? p.len / (p.to - p.from));
    }
  }
  if (pieces.length === 0) {
    const lostCut = oldCuts ? locate(oldCuts, s) : null;
    return { time: { start: oldCuts ? neighbour(oldCuts, newCuts, lostCut, s) : s }, method: "source", status: "lost" };
  }
  const start = pieces[0].from;
  let end = pieces[pieces.length - 1].to;
  if (end <= start + EPS) end = pieces[0].to; // reordered: keep the first surviving piece
  const kept = pieces.reduce((sum, p) => sum + (p.to - p.from), 0);
  const exact = Math.abs(covered - (e - s)) < 0.05 && Math.abs(end - start - kept) < 0.05;
  return { time: { start: r3(start), end: r3(end) }, method: "source", status: exact ? "exact" : "clamped" };
}

export interface RemappedAnchor {
  anchor: Anchor;
  /** the span in the old version; absent when the anchor has no time (anchored only to the script) */
  from?: TimeSpan;
  remap: RemapInfo;
}

/**
 * Remap a whole anchor: time, frame (when `fps` is known) and entity. The region is left untouched.
 * With `newScript` (the frozen script of the new version) an anchor that has a `target` is carried by target first
 * (PROTOCOL §8.8); without it, or for anchors without target, behaviour is the time/source remap only.
 */
export function remapAnchor(
  oldTl: Timeline | null | undefined,
  newTl: Timeline | null | undefined,
  anchor: Anchor,
  fps?: number | null,
  newScript?: Script | null,
): RemappedAnchor {
  const t = anchor.target;
  // targets taken from the auto-script (scriptVersion null) are always remapped by time
  const out = t && newScript && t.scriptVersion !== null ? remapByTarget(oldTl, newTl, anchor, t, newScript, fps) : remapByTime(oldTl, newTl, anchor, fps);
  if (anchor.source) {
    // lost: it keeps naming what it was about, in the old version
    const found = out.anchor.time && out.remap.status !== "lost" && out.remap.method !== "identity" ? sourceAt(newTl, out.anchor.time.start) : null;
    const source = found ?? (anchor.time ? sourceAt(oldTl, anchor.time.start) : null);
    if (source) out.anchor = { ...out.anchor, source };
  }
  return out;
}

/** Item types whose ids are positions (cuts, words…): never followed by id. */
const POSITIONAL = new Set(["range", "cut", "word", "speaker", "transition"]);

/**
 * BL-169 C3: a comment on a graphic follows the graphic with the same id, type and label in the new version, at the same
 * distance from its start (clamped to it). Null when there is no such graphic: the time is carried as before.
 */
function byGraphicId(oldTl: Timeline | null | undefined, newTl: Timeline | null | undefined, anchor: Anchor, from: TimeSpan): RemappedAnchor | null {
  const ref = anchor.entity;
  if (!ref || POSITIONAL.has(ref.type)) return null;
  const find = (tl: Timeline | null | undefined) => tl?.tracks.find((t) => t.id === ref.track)?.items.find((i) => i.id === ref.id && i.type === ref.type);
  const was = find(oldTl);
  const now = find(newTl);
  if (!was || !now || (was.label ?? "") !== (now.label ?? "")) return null;
  const end = now.end ?? now.start;
  const at = (t: number) => r3(Math.min(Math.max(now.start + (t - was.start), now.start), Math.max(end, now.start)));
  const time = from.end != null ? { start: at(from.start), end: at(from.end) } : { start: at(from.start) };
  const next: Anchor = { ...anchor, time, entity: { ...ref, ...(now.label ? { label: now.label } : {}) } };
  if (anchor.frame !== undefined) delete next.frame;
  return { anchor: next, from, remap: { method: "target", status: "exact" } };
}

function remapByTime(oldTl: Timeline | null | undefined, newTl: Timeline | null | undefined, anchor: Anchor, fps?: number | null): RemappedAnchor {
  const from = anchor.time;
  // anchored only to the script and not carried by target: nothing to move in time
  if (!from) return { anchor: { ...anchor }, remap: { method: "identity", status: "exact" } };
  const graphic = byGraphicId(oldTl, newTl, anchor, from);
  if (graphic) {
    if (anchor.frame !== undefined && fps && fps > 0) graphic.anchor.frame = Math.max(0, Math.floor(graphic.anchor.time!.start * fps + 1e-4));
    return graphic;
  }
  const res = mapSpan(oldTl, newTl, from, anchor.source ?? null);
  // BL-105: sidecar times are FILE times, cover frames included. Through source time the cut items already sit after the
  // cover, but a plain identity map must still account for a different number of cover frames (none -> 1, 1 -> none).
  if (res.method === "identity" && fps && fps > 0) {
    const shift = ((newTl?.coverFrames ?? 0) - (oldTl?.coverFrames ?? 0)) / fps;
    if (shift !== 0) {
      res.time = { start: Math.max(0, r3(res.time.start + shift)), ...(res.time.end != null ? { end: Math.max(0, r3(res.time.end + shift)) } : {}) };
    }
  }
  const next: Anchor = { ...anchor, time: res.time.end != null ? { start: res.time.start, end: res.time.end } : { start: res.time.start } };
  const moved = Math.abs(res.time.start - from.start) > EPS;

  if (anchor.frame !== undefined && moved) {
    if (fps && fps > 0) next.frame = Math.max(0, Math.floor(res.time.start * fps + 1e-4));
    else delete next.frame;
  }

  if (anchor.entity && res.method === "source") {
    const ent = res.status === "lost" ? undefined : remapEntity(oldTl, newTl, anchor.entity, res.time.start);
    if (ent) next.entity = ent;
    else delete next.entity;
  }
  return { anchor: next, from, remap: { method: res.method, status: res.status } };
}

function remapByTarget(
  oldTl: Timeline | null | undefined,
  newTl: Timeline | null | undefined,
  anchor: Anchor,
  t: NonNullable<Anchor["target"]>,
  script: Script,
  fps?: number | null,
): RemappedAnchor {
  const obj = findTarget(script, t);

  if (t.kind === "transcript" && obj) {
    // spoken words move with the media: remap through source, then point at the section that now holds them
    const r = remapByTime(oldTl, newTl, anchor, fps);
    const at = r.anchor.time && r.remap.status !== "lost" ? sectionAt(script, r.anchor.time.start) : null;
    const target = { ...t, scriptVersion: script.version, ...(at ? { id: at } : { missing: true }) };
    if (at) delete target.missing;
    return { ...r, anchor: { ...r.anchor, target } };
  }

  if (!obj) {
    // the object is gone in this version: keep what the time says, flag the target
    const target = { ...t, missing: true };
    if (!anchor.time) return { anchor: { ...anchor, target }, remap: { method: "target", status: "lost" } };
    const r = remapByTime(oldTl, newTl, anchor, fps);
    return { ...r, anchor: { ...r.anchor, target } };
  }

  const from = anchor.time;
  const span = resolveTargetTime(script, t, { timeline: newTl });
  const next: Anchor = { ...anchor };
  const target = { ...t, scriptVersion: script.version };
  delete target.missing;
  let status: RemapStatus = "exact";

  if (t.kind === "text" && obj.kind === "section") {
    const value = t.field ? obj.section[t.field] : null;
    const at = value && t.quote ? value.indexOf(t.quote) : -1;
    if (at >= 0) target.offsets = { start: at, end: at + t.quote!.length };
    else {
      delete target.offsets;
      status = "clamped";
    }
  }

  if (span) {
    next.time = span.end != null ? { start: span.start, end: span.end } : { start: span.start };
    if (anchor.frame !== undefined && (!from || Math.abs(span.start - from.start) > EPS)) {
      if (fps && fps > 0) next.frame = Math.max(0, Math.floor(span.start * fps + 1e-4));
      else delete next.frame;
    }
    if (anchor.entity) {
      const ent = remapEntity(oldTl, newTl, anchor.entity, span.start);
      if (ent) next.entity = ent;
      else delete next.entity;
    }
  } else {
    // the object has no place in this cut (global item, omitted section): time, frame, region and entity no longer apply
    delete next.time;
    delete next.frame;
    delete next.region;
    delete next.entity;
  }
  next.target = target;
  return { anchor: next, ...(from ? { from } : {}), remap: { method: "target", status } };
}

function remapEntity(oldTl: Timeline | null | undefined, newTl: Timeline | null | undefined, ref: NonNullable<Anchor["entity"]>, newT: number) {
  const track = newTl?.tracks.find((t) => t.id === ref.track);
  if (!track) return undefined;
  const oldItem = oldTl?.tracks.find((t) => t.id === ref.track)?.items.find((i) => i.id === ref.id);
  const hits = track.items.filter((i) => i.type === ref.type && newT >= i.start - EPS && newT < (i.end ?? i.start) + EPS);
  const pick = hits.find((i) => oldItem?.source && i.source?.name === oldItem.source.name) ?? hits[0];
  if (!pick) return undefined;
  return { track: ref.track, id: pick.id, type: pick.type, ...(pick.label ? { label: pick.label } : {}) };
}
