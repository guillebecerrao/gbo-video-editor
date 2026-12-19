/**
 * BL-136: the words of a piece's cover and post text in the Review list. Every rule lives in the server
 * (src/core/asset-status.ts); here only what each state says. Pure.
 */
import type { AssetStatus } from "@core/api";
import { formatRoute } from "./routes";
import { NOT_TAKEN_FLAG_MS, formatAge } from "./reviewList";

export type ChipTone = "needs" | "waiting" | "late" | "working" | "muted";
export interface StatusChip {
  key: string;
  text: string;
  tone: ChipTone;
  /** the full text when the chip is cut */
  title?: string;
}

const isThumb = (a: AssetStatus) => a.artifact === "thumb-16x9";
export const isCover = (a: AssetStatus) => a.artifact !== "post";
const vv = (v: number | null) => (v === null ? null : `v${String(v).padStart(2, "0")}`);

/** `several`: the piece shows more than one kind of cover, so each one says its format. */
export function assetLabel(a: AssetStatus, several = false): string {
  if (a.artifact === "post") return "Text";
  if (isThumb(a)) return "Thumbnail";
  return several ? (a.artifact === "cover-4x5" ? "Cover 4:5" : "Cover 9:16") : "Cover";
}

/** What the owner decided. Never says "final" or "chosen" for something that could not be read. */
export function decisionText(a: AssetStatus): string {
  const which = [a.variant?.toUpperCase(), vv(a.version)].filter(Boolean).join(" · ");
  switch (a.decision) {
    case "none": return a.artifact === "post" ? "No text" : isThumb(a) ? "No thumbnail" : "No cover";
    case "options": return `Choose a ${isThumb(a) ? "thumbnail" : "cover"} · ${a.options} option${a.options === 1 ? "" : "s"}`;
    case "review": return `To review${which ? ` · ${which}` : ""}`;
    case "chosen": return `Chosen${which ? ` · ${which}` : ""}`;
    case "final": return `Final ✓${which ? ` · ${which}` : ""}`;
    case "unknown": return `Unknown: ${(a.why ?? "it could not be read").toLowerCase()}`;
  }
}

/** The work on it, what waits on the owner first. */
export function workChips(a: AssetStatus, now: number): StatusChip[] {
  const out: StatusChip[] = [];
  const add = (key: string, tone: ChipTone, text: string, title?: string) => out.push({ key, tone, text, ...(title ? { title } : {}) });
  const decided = a.decision === "chosen" || a.decision === "final";
  if (a.news) {
    const what = a.artifact === "post" ? `New version ${vv(a.news.version)}` : `New options · ${a.news.count}`;
    if (!decided) add("news", "needs", "New");
    else if (a.news.seen) add("news", "needs", `${what} · not decided`, "You opened them. Choose one of them, or keep the one you had");
    else add("news", "needs", what);
  }
  if (a.declined) add("declined", "needs", `Declined: ${a.declined.note ?? "no reason given"}`, a.declined.note ?? undefined);
  if (a.answered) add("answered", "needs", `Agent answered: ${a.answered.note ?? "done, no new version"}`, a.answered.note ?? undefined);
  if (a.toAnswer) add("answer", "needs", `${a.toAnswer} to answer`);
  if (a.toVerify) add("verify", "needs", `${a.toVerify} to verify`);
  if (a.waiting) {
    const ageMs = a.waiting.since ? Math.max(0, now - Date.parse(a.waiting.since)) : null;
    const age = ageMs === null ? "" : ` · ${formatAge(ageMs)}`;
    const what = a.waiting.change ? "Change requested" : "Requested";
    if (ageMs !== null && ageMs >= NOT_TAKEN_FLAG_MS) add("waiting", "late", `⚠ ${what}, not taken${age}`, "No agent has picked it up yet");
    else add("waiting", "waiting", `${what}${age}`, "No agent has picked it up yet");
  }
  if (a.working) add("working", "working", a.working.change ? "Agent working on your change" : "Agent working");
  if (a.unreadable) add("unreadable", "muted", "Request status unknown", "The state the agent wrote cannot be read");
  if (a.inVideo === "next") add("video", "muted", "Goes in the next version", "The current video still carries another cover, or none");
  if (a.inVideo === "not-yet") add("video", "muted", "Not in the current video");
  if (a.inVideo === "without") add("video", "muted", "Next version without a cover");
  if (a.inVideo === "unknown") add("video", "muted", "In the video: unknown", "The current video does not say which cover it carries");
  return out;
}

/** "Keep v01": the owner opened the new round and may settle for what they had. */
export const canKeep = (a: AssetStatus): boolean => !!a.news?.seen && (a.decision === "chosen" || a.decision === "final");

/** Where the state leads in Publish: the review of that round (`rid`), else the package of the piece. */
export function assetHref(project: string, piece: string, a: AssetStatus, rid: string | null): string {
  if (!rid) return formatRoute(project, "publish", [piece]);
  return `${formatRoute(project, "publish", isCover(a) ? [piece, "covers"] : [piece])}?r=${encodeURIComponent(rid)}`;
}

/** The small picture; the file's time is in the address so a replaced file shows at once. */
export const thumbUrl = (project: string, t: NonNullable<AssetStatus["thumb"]>): string =>
  `/media/project/thumb?${new URLSearchParams({ path: project, file: t.file, v: String(Math.floor(t.mtimeMs)) })}`;
