/**
 * BL-161: a page from an older Frameback build notices the new one and reloads at a safe moment, or offers to.
 * The served index.html names its entry script with a content hash (`/assets/index-<hash>.js`): when the one the server
 * serves now differs from the one this page runs, the page is old. Pure parts here (freshness.test.ts); the component is
 * components/UpdateNotice.tsx.
 */

/** The entry script of an index.html (null for a page without a built bundle, e.g. the dev server). */
export function entryOf(html: string): string | null {
  for (const tag of html.match(/<script\b[^>]*>/gi) ?? []) {
    if (!/\btype\s*=\s*["']?module/i.test(tag)) continue;
    const src = /\bsrc\s*=\s*["']?([^"'\s>]+)/i.exec(tag)?.[1];
    if (src && src.startsWith("/assets/")) return src;
  }
  return null;
}

export type FreshStep = "none" | "reload" | "offer";

export interface FreshInput {
  /** the entry script this page runs */
  mine: string | null;
  /** the entry script of the index.html served now */
  served: string | null;
  /** something is being written (a comment, a reply, a text): never reload under it */
  writing: boolean;
  /** the page is out of sight */
  hidden: boolean;
  /** the page was just shown (loaded, restored from the browser's cache, back to the tab) */
  justShown: boolean;
  /** the build a reload was already tried for (from this tab): not twice */
  triedFor: string | null;
}

export function nextStep(i: FreshInput): FreshStep {
  if (!i.mine || !i.served || i.mine === i.served) return "none";
  if (i.writing || i.triedFor === i.served) return "offer";
  return i.hidden || i.justShown ? "reload" : "offer";
}

/** Is something being written on the page? Any non-empty text box, or the focus in an editable field. */
export function isWriting(doc: Document): boolean {
  for (const t of Array.from(doc.querySelectorAll("textarea"))) if (t.value.trim()) return true;
  for (const e of Array.from(doc.querySelectorAll<HTMLElement>("[contenteditable]:not([contenteditable=false])"))) if ((e.textContent ?? "").trim()) return true;
  const a = doc.activeElement as HTMLElement | null;
  if (!a) return false;
  if (a.isContentEditable || a.tagName === "TEXTAREA") return true;
  return a.tagName === "INPUT" && !!(a as HTMLInputElement).value && /^(text|search|url|email|number|)$/.test((a as HTMLInputElement).type);
}
