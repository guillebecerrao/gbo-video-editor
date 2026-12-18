/** BL-105: the cover a video carries / should carry (PROTOCOL §10.10). Pure helpers; Frameback never renders. */
import type { Comment } from "@core/schema";

/** The open cover change on a video review's comments: what makes "Process review" available on an approved version. */
export function pendingCover(comments: readonly Pick<Comment, "id" | "request" | "human">[]): { id: string; basedOn: string | null } | null {
  const c = comments.find((x) => x.request?.kind === "cover" && (x.human.status === "open" || x.human.status === "reopened"));
  return c && c.request?.kind === "cover" ? { id: c.id, basedOn: c.request.basedOn } : null;
}

/** `ia_charla_reel-1-hook_cover-9x16_b_v03` → `Cover 9:16 · B · v03`; anything else is shown as it is. */
export function coverLabel(stem: string | null | undefined): string {
  if (!stem) return "none";
  const m = /_(cover-9x16|cover-4x5|thumb-16x9)(?:_([a-z]))?_(v\d{2,})$/.exec(stem);
  if (!m) return stem;
  const kind = m[1] === "thumb-16x9" ? "Thumb 16:9" : m[1] === "cover-4x5" ? "Cover 4:5" : "Cover 9:16";
  return `${kind}${m[2] ? ` · ${m[2].toUpperCase()}` : ""} · ${m[3]}`;
}

/** The sentence of the invitation: never starts anything, it leads to Process review. */
export function coverInvitation(basedOn: string | null): string {
  return basedOn ? `New cover chosen (${coverLabel(basedOn)}): regenerate the video with it.` : "No cover chosen: regenerate the video without a cover frame.";
}
