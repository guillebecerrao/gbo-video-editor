/** Pure helpers of "Ask the agent" (EP-005 R5, PROTOCOL §11). */
import type { AgentRequestKind, AgentRequestState, AgentRequestView, AgentRequestsSummary, FileEntry, PieceSummary } from "@core/api";

export const MAX_TEXT_BYTES = 16 * 1024;
export const MAX_REFS = 20;

export const KIND_LABELS: Record<AgentRequestKind, string> = {
  start: "Start the project",
  "first-version": "First version",
  variants: "Variants",
  other: "Something else",
  generate: "Generate an asset",
  redo: "Redo an asset",
};

export const STATE_LABELS: Record<AgentRequestState, string> = {
  pending: "Pending",
  picked: "Taken",
  done: "Done",
  declined: "Declined",
  invalid: "Unreadable status",
};

export function textBytes(s: string): number {
  return new TextEncoder().encode(s.replace(/\r\n?/g, "\n").trim()).length;
}

/** The text to paste into the agent session the human opens himself (Frameback never starts it). */
export function sessionPrompt(projectPath: string, dir: string): string {
  return [
    `Project: ${projectPath} (inside the Frameback root)`,
    `Read ${dir}/ and take the pending requests (Frameback PROTOCOL §11): mark each one picked, do it, then done or declined.`,
  ].join("\n");
}

/** "2 pending · 1 taken" for the bar; "" when there is nothing to report. */
export function summarize(list: AgentRequestView[]): string {
  const n = (s: AgentRequestState) => list.filter((r) => r.state === s).length;
  const parts: string[] = [];
  if (n("pending")) parts.push(`${n("pending")} pending`);
  if (n("picked")) parts.push(`${n("picked")} taken`);
  if (!parts.length && list.length) parts.push(`${list.length} request${list.length === 1 ? "" : "s"}, none open`);
  return parts.join(" · ");
}

// ------------------------------------------------------------------ BL-112: state at a glance ----

/** When a request reached its current state: the status file's mtime (server clock), else the agent's `at`. */
export const changedAt = (r: AgentRequestView): string | null => r.stateChangedAt ?? r.stateAt ?? null;

/** Without a marker on this device, a `done` older than this is not news. */
export const FRESH_MS = 3 * 24 * 3600_000;

const SEEN_KEY = (project: string) => `frameback:requests-seen:${project}`;

/**
 * The per-device "last seen" marker of a project's requests: the newest `done` time the user has seen (a server time,
 * so it compares with `changedAt` without clock skew). Kept in localStorage only; null when absent or unavailable.
 */
export function readSeen(project: string, store: Pick<Storage, "getItem"> | null = safeStorage()): string | null {
  try {
    const v = store?.getItem(SEEN_KEY(project)) ?? null;
    return v && Number.isFinite(Date.parse(v)) ? v : null;
  } catch {
    return null;
  }
}

/** Moves the marker forward to `iso` (never back). */
export function writeSeen(project: string, iso: string | null, store: Pick<Storage, "getItem" | "setItem"> | null = safeStorage()): void {
  if (!iso || !Number.isFinite(Date.parse(iso))) return;
  const cur = readSeen(project, store);
  if (cur && Date.parse(cur) >= Date.parse(iso)) return;
  try {
    store?.setItem(SEEN_KEY(project), iso);
  } catch {
    /* private mode or full: the notice simply shows again */
  }
}

function safeStorage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/** A `done` at `at` is news on this device: after the marker; without one, only when recent. */
export function isNews(at: string | null, seen: string | null, now: number = Date.now()): boolean {
  const t = at ? Date.parse(at) : NaN;
  if (!Number.isFinite(t)) return false;
  return seen ? t > Date.parse(seen) : now - t < FRESH_MS;
}

/** The `done` requests this device has not seen, newest first. */
export function unseenDone(list: AgentRequestView[], seen: string | null, now: number = Date.now()): AgentRequestView[] {
  return list
    .filter((r) => r.state === "done" && isNews(changedAt(r), seen, now))
    .sort((a, b) => Date.parse(changedAt(b) ?? "") - Date.parse(changedAt(a) ?? ""));
}

/** The newest `done` time of the list (what "seen" moves to). */
export function latestDone(list: AgentRequestView[]): string | null {
  let best: string | null = null;
  for (const r of list) {
    const at = r.state === "done" ? changedAt(r) : null;
    if (at && Number.isFinite(Date.parse(at)) && (!best || Date.parse(at) > Date.parse(best))) best = at;
  }
  return best;
}

/** Open first (pending / taken / unreadable), then finished (done / declined); each newest first as the server sends. */
export function splitRequests(list: AgentRequestView[]): { open: AgentRequestView[]; finished: AgentRequestView[] } {
  return { open: list.filter((r) => r.state !== "done" && r.state !== "declined"), finished: list.filter((r) => r.state === "done" || r.state === "declined") };
}

/** The Home chip of a project's requests: news first, then open ones; null when there is nothing to say. */
export function requestsChip(s: AgentRequestsSummary | undefined, seen: string | null, now: number = Date.now()): { text: string; tone: "agent-done" | "agent-open" } | null {
  if (!s) return null;
  if (s.done > 0 && isNews(s.lastDoneAt, seen, now)) return { text: "Agent: done", tone: "agent-done" };
  if (s.open > 0) return { text: `${s.open} request${s.open === 1 ? "" : "s"} open`, tone: "agent-open" };
  return null;
}

/** File mtimes may trail the Done sidecar a little (copy, sync): accepted up to this much after it. */
export const DELIVERY_SLACK_MS = 2 * 60_000;

export interface Delivery {
  /** "v01 · reel", "Cover 9:16 v03 · reel" */
  label: string;
  /** a route of the frame (review of that version, or the piece's package in Publish) */
  href: string;
}

const ARTIFACT_LABEL: Record<string, string> = { "cover-9x16": "Cover 9:16", "cover-4x5": "Cover 4:5", "thumb-16x9": "Thumbnail", post: "Post text" };

/**
 * BL-112: what a `done` request delivered, inferred from the project (never from the note): for an asset request, the
 * newest file of that artifact of its piece written in the request's window; otherwise the newest video version of its
 * pieces written in that window. The window runs from the request's creation to when it became Done (`changedAt`, plus
 * DELIVERY_SLACK_MS). null when it cannot be told (no pieces, no times, nothing in the window).
 */
export function deliveryOf(r: AgentRequestView, pieces: PieceSummary[] | undefined, routes: { review: (piece: string, version: number | null) => string; publish: (piece: string) => string }): Delivery | null {
  if (r.state !== "done" || !pieces || r.pieces.length === 0) return null;
  const since = r.created ? Date.parse(r.created) : NaN;
  const at = changedAt(r);
  const until = at ? Date.parse(at) + DELIVERY_SLACK_MS : NaN;
  if (!Number.isFinite(since) || !Number.isFinite(until)) return null;
  // written after the request and no later than it became Done (later versions answer other requests)
  const after = (f: FileEntry) => {
    const t = f.mtime ? Date.parse(f.mtime) : NaN;
    return f.type === "file" && t >= since && t <= until && !!f.asset && !f.asset.sidecar && !f.asset.final;
  };
  const newest = (a: FileEntry, b: FileEntry) => (b.asset!.version ?? 0) - (a.asset!.version ?? 0) || Date.parse(b.mtime!) - Date.parse(a.mtime!);
  const artifact = r.asset?.artifact;
  if (artifact) {
    const piece = r.pieces[0];
    const st = pieces.find((p) => p.id === piece)?.artifacts.find((a) => a.artifact === artifact);
    const f = [...(st?.current ?? []), ...(st?.previous ?? [])].filter(after).sort(newest)[0];
    if (!f) return null;
    const v = f.asset!.version;
    return { label: `${ARTIFACT_LABEL[artifact] ?? artifact}${v != null ? ` v${String(v).padStart(2, "0")}` : ""} · ${piece}`, href: routes.publish(piece) };
  }
  let best: { piece: string; f: FileEntry } | null = null;
  for (const piece of r.pieces) {
    const st = pieces.find((p) => p.id === piece)?.artifacts.find((a) => a.artifact === "video");
    const f = [...(st?.current ?? []), ...(st?.previous ?? [])].filter((x) => after(x) && x.media === "video").sort(newest)[0];
    if (f && (!best || Date.parse(f.mtime!) > Date.parse(best.f.mtime!))) best = { piece, f };
  }
  if (!best) return null;
  const v = best.f.asset!.version;
  return { label: `${v != null ? `v${String(v).padStart(2, "0")}` : "Video"} · ${best.piece}`, href: routes.review(best.piece, v) };
}
