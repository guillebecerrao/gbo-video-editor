/**
 * The "Animations" row of the timeline (BL-079): one block per animation of the script (the producer's, else the one
 * derived from the timeline's motion/broll tracks), so Remotion renders can be picked and commented on the timeline.
 * Pure and DOM-free (animations.test.ts). Labels are shared with the script pane.
 */
import type { Comment, Script, ScriptAnimation } from "@core/schema";

export const ANIM_KIND_LABELS: Record<string, string> = {
  card: "Card", lower_third: "Lower third", title: "Title", chapter: "Chapter", zoom: "Zoom", punch: "Punch-in",
  broll: "B-roll", caption: "Caption", end_card: "End card", sfx: "SFX", other: "Other",
};
export const animKindLabel = (k: string) => ANIM_KIND_LABELS[k] ?? k.replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase());
/** Kind used for icon and colour: unknown slugs look like "other". */
export const knownAnimKind = (k: string) => (k in ANIM_KIND_LABELS ? k : "other");

/** Animations in time order (ties keep script order). `null` script: no row. */
export function animationBlocks(script: Script | null | undefined): ScriptAnimation[] {
  if (!script || !script.animations.length) return [];
  return script.animations.map((a, i) => ({ a, i })).sort((x, y) => x.a.start - y.a.start || x.i - y.i).map((x) => x.a);
}

/** End of the block on the strip: a point animation (no `end`) has none. */
export const animEnd = (a: ScriptAnimation): number | null => (a.end != null && a.end > a.start ? a.end : null);

/** `${kind} · label` plus the text, for tooltips and aria labels. */
export function animTitle(a: ScriptAnimation): string {
  return a.text ? `${animKindLabel(a.kind)} · ${a.label}: ${a.text}` : `${animKindLabel(a.kind)} · ${a.label}`;
}

/** Number of comments on each animation (same thread the script pane shows), by animation id. */
export function animationCommentCounts(comments: readonly Comment[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const c of comments) {
    const t = c.anchor.target;
    if (!t || t.missing || t.kind !== "animation") continue;
    out.set(t.id, (out.get(t.id) ?? 0) + 1);
  }
  return out;
}

const ROW_KEY = "frameback.animRow";
/** The row is visible unless the viewer hid it (a per-browser convenience). */
export function readAnimRow(): boolean {
  try { return localStorage.getItem(ROW_KEY) !== "0"; } catch { return true; }
}
export function saveAnimRow(on: boolean): void {
  try { localStorage.setItem(ROW_KEY, on ? "1" : "0"); } catch { /* storage unavailable */ }
}
