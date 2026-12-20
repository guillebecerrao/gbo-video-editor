/**
 * BL-139: the Review list as a queue. One item per piece (or per loose video), with what its video, cover and text say in
 * a table cell, whose turn it is, its short name, the order of the list and what "previous / next" follow. Pure; the
 * states come from reviewList.ts (video) and assetStatus.ts (cover and text).
 */
import type { AssetStatus, PieceSummary, ReviewableVideo } from "@core/api";
import { assetLabel, decisionText, isCover, workChips, type ChipTone, type StatusChip } from "./assetStatus";
import { STATUS_TEXT, formatAge, groupByPiece, inFilter, isDoneRow, isNew, isSuperseded, isUnseen, needsYou, pieceView, piecesWithAssets, versionStatus, type ListFilter, type PieceView } from "./reviewList";

export type Tone = "you" | "late" | "agent" | "ok" | "none" | "idle";
/** whose turn it is; `late`: asked, and no agent took it */
export type Who = "you" | "late" | "agent" | null;
export type CellKey = "video" | "cover" | "text";

export interface QueueCell {
  key: CellKey;
  label: string;
  main: string;
  mainTone: Tone;
  /** what is pending, most pressing first */
  chips: StatusChip[];
  who: Who;
  /** since when `who` is waited for; null = the server does not know */
  since: string | null;
  /** the cover or text this cell speaks of; null for the video */
  asset: AssetStatus | null;
}

export type Turn = "you" | "agent" | "quiet";

export interface QueueItem {
  /** the piece id, or the file of a video without a piece */
  key: string;
  num: string;
  name: string;
  /** the whole id or file name */
  full: string;
  view: PieceView;
  video: QueueCell;
  /** null: it does not apply (a loose video, or a ratio without covers) */
  cover: QueueCell | null;
  text: QueueCell | null;
  turn: Turn;
  late: boolean;
  fresh: boolean;
  since: string | null;
  /** open comments of the current version */
  comments: number;
  version: number | null;
  /** what opening the piece opens */
  next: CellKey;
  /** place in the project's order (By number) */
  rank: number;
}

export const CHIP_TONE: Record<ChipTone, Tone> = { needs: "you", waiting: "agent", late: "late", working: "agent", muted: "idle" };

const oldest = (...at: (string | null | undefined)[]): string | null => at.filter((x): x is string => !!x).sort((a, b) => Date.parse(a) - Date.parse(b))[0] ?? null;
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

// -------------------------------------------------------------------- cells ----

export function videoCell(v: PieceView, now: number): QueueCell {
  const cell: QueueCell = { key: "video", label: "Video", main: "No video yet", mainTone: "none", chips: [], who: null, since: null, asset: null };
  const r = v.current;
  if (!r) return cell;
  const status = versionStatus(r);
  const add = (key: string, tone: ChipTone, text: string, title?: string) => cell.chips.push({ key, tone, text, ...(title ? { title } : {}) });
  cell.main = status === "final" ? "Final" : STATUS_TEXT[status];
  cell.mainTone = status === "final" ? "ok" : status === "missing" || status === "freed" ? "none" : "idle";
  if (isUnseen(r) && !isDoneRow(r) && !isSuperseded(r)) {
    cell.main = "Not opened";
    cell.mainTone = cell.who = "you";
    cell.since = r.mtime;
  }
  const need = needsYou(r);
  if (need.total) {
    cell.who = "you";
    cell.since = oldest(cell.since, r.review?.counts.needsSince, need.verify ? r.mtime : null); // what is to verify came with this version
    if (need.answer) add("answer", "needs", `${need.answer} to answer`);
    if (need.verify) add("verify", "needs", `${need.verify} to verify`);
    if (need.process) add("process", "needs", `${plural(r.review!.counts.toProcess!, "comment")} to send`, "They reach the agent when you press Process review");
  }
  const state = r.missing || isSuperseded(r) || status === "final" ? null : r.review?.state;
  if (state === "submitted" || state === "processing") {
    const late = v.notTaken?.flagged ?? false;
    if (late && status === "submitted") cell.main = "Sent"; // the rest of the sentence is who did not take it
    if (late) add("late", "late", `Not taken ${formatAge(v.notTaken!.ageMs)}`, "Process review sent, and no agent has taken it yet");
    else if (status === "reopened") add("state", "working", STATUS_TEXT[state]);
    else if (!cell.who) cell.mainTone = "agent";
    if (!cell.who) {
      cell.who = late ? "late" : "agent";
      cell.since = v.notTaken?.since ?? null;
    }
  }
  if (v.finalEarlier) add("final", "muted", `Final: v${v.finalEarlier.version ?? "?"}`, "An earlier version is the final; it stays until you approve another one");
  return cell;
}

export function assetCell(a: AssetStatus, now: number, several = false): QueueCell {
  const chips = workChips(a, now);
  const late = chips.some((c) => c.tone === "late");
  const who: Who = a.needs > 0 ? "you" : late ? "late" : a.waiting || a.working ? "agent" : null;
  const decided = a.decision === "final" || !!a.final;
  return {
    key: isCover(a) ? "cover" : "text",
    label: assetLabel(a, several),
    main: decisionText(a),
    mainTone: decided ? "ok" : a.decision === "none" || a.decision === "unknown" ? "none" : a.decision !== "chosen" && who === "you" ? "you" : "idle",
    chips,
    who,
    since: who === "you" ? a.since : who ? a.waiting?.since ?? null : null,
    asset: a,
  };
}

const PRESSING: Who[] = ["you", "late", "agent", null];

/** The mark of a cell: whose turn it is, else what was decided. */
export const cellTone = (c: QueueCell): Tone => c.who ?? c.mainTone;
export const cellTitle = (c: QueueCell): string => [c.main, ...c.chips.map((x) => x.title ? `${x.text} (${x.title})` : x.text)].join(" · ");

/** One line for the phone: "Video: 2 to verify", "Choose a cover · 3 options", "No cover · Declined: …". */
export function cellPhrase(c: QueueCell): string {
  const work = c.chips[0]?.text;
  if (c.main === "Unknown" && work) return `${c.label}: ${work[0].toLowerCase()}${work.slice(1)}`;
  if (c.mainTone === "you" || c.mainTone === "none") return (c.main.startsWith("To review") || c.main === "Not opened" || c.main === "Unknown" ? `${c.label}: ${c.main.toLowerCase()}` : c.main) + (work ? ` · ${work}` : "");
  return `${c.label}: ${work ?? c.main}`;
}

// -------------------------------------------------------------------- names ----

const PIECE = /^(yt|reel|feed)(?:-(\d+)-(.+))?$/;
const FORMAT_NAME: Record<string, string> = { yt: "YouTube", reel: "Reel", feed: "Feed" };
const sentence = (slug: string) => { const t = slug.replace(/-+/g, " ").trim(); return t ? t[0].toUpperCase() + t.slice(1) : t; };

/**
 * `reel-14-studio-talk-first-frame` → 14, "First frame": the number, and the name without the words that every piece of the
 * project starts with. The words are those of the format with most pieces; a name is never left empty. A label written
 * by hand, or an id of another shape, is kept as it is.
 */
export function shortNames(pieces: readonly { id: string; label?: string }[]): Map<string, { num: string; name: string }> {
  const parsed = pieces.map((p) => ({ ...p, m: PIECE.exec(p.id) }));
  const byFormat = new Map<string, string[][]>();
  for (const { m } of parsed) if (m?.[3]) byFormat.set(m[1], [...(byFormat.get(m[1]) ?? []), m[3].split("-")]);
  const most = [...byFormat.values()].sort((a, b) => b.length - a.length)[0] ?? [];
  const common: string[] = [];
  if (most.length > 1) {
    const room = Math.min(...most.map((w) => w.length)) - 1; // at least one word stays
    while (common.length < room && most.every((w) => w[common.length] === most[0][common.length])) common.push(most[0][common.length]);
  }
  const prefix = common.join("-");
  const reels = byFormat.has("reel");
  return new Map(parsed.map(({ id, label, m }) => {
    if (!m) return [id, { num: "", name: label ?? id }];
    const [, format, n, slug] = m;
    // the number alone is the reel's; the other formats say which they are
    const num = format === "reel" || !reels ? n ?? "" : `${format.toUpperCase()}${n ?? ""}`;
    const rest = slug && prefix && slug.startsWith(`${prefix}-`) ? slug.slice(prefix.length + 1) : slug;
    return [id, { num, name: label ?? (rest ? sentence(rest) : FORMAT_NAME[format]) }];
  }));
}

// -------------------------------------------------------------------- items ----

export function queueItems(reviewables: readonly ReviewableVideo[], pieces: readonly PieceSummary[], now: number): QueueItem[] {
  const info = new Map(pieces.map((p) => [p.id, p]));
  const groups = groupByPiece(reviewables.filter((r) => !r.subject), pieces.map((p) => p.id), piecesWithAssets(pieces));
  const names = shortNames(groups.filter((g) => g.piece !== null).map((g) => ({ id: g.piece!, label: info.get(g.piece!)?.label })));
  const views = groups.flatMap((g) => (g.piece === null ? g.rows.map((r) => ({ ...pieceView({ piece: r.file, rows: [r] }, now), piece: null })) : [pieceView(g, now, info.get(g.piece)?.assets)]));
  const items = views.map((view): QueueItem => {
    const key = view.piece ?? view.current!.file;
    const video = videoCell(view, now);
    const covers = view.assets.filter(isCover);
    // several kinds of cover: the cell speaks of the one that needs something; all of them are in the detail of the row
    const cover = covers.map((a) => assetCell(a, now, covers.length > 1)).sort((a, b) => PRESSING.indexOf(a.who) - PRESSING.indexOf(b.who))[0] ?? null;
    const post = view.assets.find((a) => !isCover(a));
    const text = post ? assetCell(post, now) : null;
    const cells = [video, cover, text].filter((c): c is QueueCell => c !== null);
    const mine = cells.filter((c) => c.who === "you");
    const theirs = cells.filter((c) => c.who === "agent" || c.who === "late");
    return {
      key,
      ...(view.piece === null ? { num: "", name: view.current!.name.replace(/\.[^.]+$/, "") } : names.get(view.piece)!),
      full: view.piece ?? view.current!.file,
      view, video, cover, text,
      turn: mine.length ? "you" : theirs.length ? "agent" : "quiet",
      late: cells.some((c) => c.who === "late"),
      fresh: isNew(view),
      since: oldest(...(mine.length ? mine : theirs).map((c) => c.since)),
      comments: view.current?.review?.counts.open ?? 0,
      version: view.current?.version ?? null,
      next: (mine[0] ?? theirs.find((c) => c.who === "late") ?? theirs[0] ?? (view.current ? video : cover ?? video)).key,
      rank: 0,
    };
  });
  // the project's order, with reel-10 after reel-9
  const n = (x: QueueItem) => Number(/\d+$/.exec(x.num)?.[0] ?? -1);
  const kind = (x: QueueItem) => (x.view.piece === null ? 3 : { yt: 0, reel: 1, feed: 2 }[PIECE.exec(x.key)?.[1] ?? ""] ?? 2);
  [...items].sort((a, b) => kind(a) - kind(b) || n(a) - n(b)).forEach((x, i) => { x.rank = i; });
  return items;
}

// --------------------------------------------------------- order and search ----

export type ListOrder = "turn" | "number";
export const TURNS: { id: Turn; title: string; how: string }[] = [
  { id: "you", title: "Your turn", how: "longest wait first" },
  { id: "agent", title: "With the agent", how: "not taken first" },
  { id: "quiet", title: "Quiet", how: "nothing waits" },
];

/** A number finds the pieces whose number starts with it; anything else, the number, the name or the whole id. */
export function matches(x: QueueItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (/^\d+$/.test(q) && x.num.replace(/\D/g, "").startsWith(q)) || (!/^\d+$/.test(q) && `${x.num} ${x.name} ${x.full}`.toLowerCase().includes(q));
}

/** By turn: the groups, and in each one the longest known wait first; one without a known time goes last, never invented. */
export function ordered(items: readonly QueueItem[], order: ListOrder): QueueItem[] {
  if (order === "number") return [...items].sort((a, b) => a.rank - b.rank);
  const turn = (x: QueueItem) => TURNS.findIndex((t) => t.id === x.turn);
  const at = (x: QueueItem) => (x.since ? Date.parse(x.since) : Number.MAX_SAFE_INTEGER);
  return [...items].sort((a, b) => turn(a) - turn(b) || (a.turn === "agent" ? Number(b.late) - Number(a.late) : 0) || at(a) - at(b) || a.rank - b.rank);
}

export function visibleItems(items: readonly QueueItem[], s: { filter: ListFilter | null; q: string; order: ListOrder }): QueueItem[] {
  return ordered(items.filter((x) => (!s.filter || inFilter(x.view, s.filter)) && matches(x, s.q)), s.order);
}

/**
 * Previous and next of the open piece. `shown`: the list as the owner left it; it does not move while they go through it,
 * although what they do changes whose turn each piece is. Without it (a direct link), the whole list by turn.
 */
export function around(items: readonly QueueItem[], key: string, shown: readonly string[]): { index: number; total: number; prev: QueueItem | null; next: QueueItem | null } | null {
  const byKey = new Map(items.map((x) => [x.key, x]));
  const kept = shown.filter((k) => byKey.has(k));
  const keys = kept.includes(key) ? kept : ordered(items, "turn").map((x) => x.key);
  const index = keys.indexOf(key);
  if (index < 0) return null;
  return { index, total: keys.length, prev: byKey.get(keys[index - 1] ?? "") ?? null, next: byKey.get(keys[index + 1] ?? "") ?? null };
}

/** `3 h 05`, `1 d 2 h`: an age for a narrow column. */
export const shortAge = (since: string, now: number): string => formatAge(Math.max(0, now - Date.parse(since))).replace(/( h \d\d) min$/, "$1").replace(/ 0 h$/, "");

// ----------------------------------------------------------------- row size ----

/** Steps of the row size control, 0 (compact) to 10 (large). */
export const SIZE_STEPS = 10;
/** Height of a vertical picture at a step. On the phone the smallest row is already tall enough to touch. */
export const pictureHeight = (step: number, phone: boolean): number => { const min = phone ? 44 : 30; return Math.round(min + (step / SIZE_STEPS) * (160 - min)); };
