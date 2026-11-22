/**
 * Layout breakpoints, in one place. Keep in sync with the `@media` blocks in styles.css:
 *   mobile  (portrait phone)  <= 700px   one column, bottom sheet, action bar
 *   tablet  701px - 1100px    today's two-column layout, narrower side panel
 *   desktop >= 1101px         unchanged
 */
export const MOBILE_QUERY = "(max-width: 700px)";
/** Devices without hover (touch): hide keyboard hints and shortcut help. */
export const NO_HOVER_QUERY = "(hover: none)";
/** Touch device: the phone layouts only ever apply to these. */
export const COARSE_QUERY = "(pointer: coarse)";

/** Size gate of the phone-landscape layout (BL-028). Orientation is NOT part of it: see `decidePhoneLandscape`. */
export const LANDSCAPE_MAX_HEIGHT = 500;
export const LANDSCAPE_MAX_WIDTH = 1000;

export interface LayoutInput {
  /** `screen.orientation.type` ("portrait-primary", "landscape-secondary"...), when the browser has it */
  orientationType?: string | null;
  /** legacy `window.orientation` (0, 90, -90, 180), when the browser has it */
  legacyAngle?: number | null;
  viewportW: number;
  viewportH: number;
  coarse: boolean;
  /** the virtual keyboard is up: a text field has focus or the visual viewport is shorter than the layout one */
  keyboardOpen: boolean;
  /** the previous decision, kept while nothing reliable says otherwise */
  previous?: boolean;
}

/**
 * Is the phone held sideways? (BL-028 rework.) The keyboard shrinks the layout viewport on Chrome for iOS and
 * Android, so a portrait phone can briefly report width > height: `(orientation: landscape)` would flip the layout
 * under the user's fingers. The DEVICE orientation decides instead; the viewport shape is only a last resort,
 * and never while the keyboard is up.
 */
export function decidePhoneLandscape(i: LayoutInput): boolean {
  if (!i.coarse || i.viewportH > LANDSCAPE_MAX_HEIGHT || i.viewportW > LANDSCAPE_MAX_WIDTH) return false;
  if (i.orientationType) return i.orientationType.startsWith("landscape");
  if (i.legacyAngle != null) return Math.abs(i.legacyAngle) === 90;
  if (!i.keyboardOpen) return i.viewportW > i.viewportH;
  return i.previous ?? false;
}

// ------------------------------------------------------------ script layout (BL-036) ----
// Desktop and tablet only. On the phone there is no split: the script is a tab of the bottom Sheet.

export type LayoutMode = "video" | "split" | "script";
export const LAYOUT_MODES: readonly LayoutMode[] = ["video", "split", "script"];
export const LAYOUT_KEY = "frameback.layout";
export const RATIO_MIN = 0.25;
export const RATIO_MAX = 0.75;
export const RATIO_DEFAULT = 0.4;
/** Arrow keys on the divider move 2 %; `[` / `]` anywhere move 5 %. */
export const RATIO_KEY_STEP = 0.02;
export const RATIO_SHORTCUT_STEP = 0.05;
/** Below this width the comments panel becomes an overlay drawer (when the script is on screen). */
export const DRAWER_QUERY = "(max-width: 1100px)";
/** Below this width a split does not fit: it falls back to the script alone. */
export const SPLIT_MIN_WIDTH = 760;
export const SPLIT_QUERY = `(min-width: ${SPLIT_MIN_WIDTH}px)`;

export interface LayoutState { mode: LayoutMode; ratio: number }

export const isLayoutMode = (v: unknown): v is LayoutMode => v === "video" || v === "split" || v === "script";

/** The share of the script column, kept inside its bounds; anything that is not a number gives the default. */
export function clampRatio(r: unknown): number {
  if (typeof r !== "number" || !Number.isFinite(r)) return RATIO_DEFAULT;
  return Math.min(RATIO_MAX, Math.max(RATIO_MIN, r));
}

/** Default when nothing is remembered: split when the video has a script, otherwise today's video-only view. */
export function defaultLayout(hasScript: boolean): LayoutState {
  return { mode: hasScript ? "split" : "video", ratio: RATIO_DEFAULT };
}

/** Parse the stored value; anything unreadable falls back to `fallback`. Never throws. */
export function parseLayout(raw: string | null | undefined, fallback: LayoutState): LayoutState {
  if (!raw) return fallback;
  try {
    const v = JSON.parse(raw) as { mode?: unknown; ratio?: unknown } | null;
    if (!v || typeof v !== "object") return fallback;
    return { mode: isLayoutMode(v.mode) ? v.mode : fallback.mode, ratio: clampRatio(v.ratio ?? fallback.ratio) };
  } catch {
    return fallback;
  }
}

/** Minimal storage surface, so tests can pass a fake (or one that throws). */
export interface KeyValueStore { getItem(k: string): string | null; setItem(k: string, v: string): void }
const browserStore = (): KeyValueStore | null => { try { return localStorage; } catch { return null; } };

export function readLayout(hasScript: boolean, store: KeyValueStore | null = browserStore()): LayoutState {
  const fallback = defaultLayout(hasScript);
  try { return store ? parseLayout(store.getItem(LAYOUT_KEY), fallback) : fallback; } catch { return fallback; }
}

/** Best effort: the layout is a per-browser convenience, so a failing storage is ignored. */
export function writeLayout(state: LayoutState, store: KeyValueStore | null = browserStore()): boolean {
  try {
    if (!store) return false;
    store.setItem(LAYOUT_KEY, JSON.stringify({ mode: state.mode, ratio: Math.round(state.ratio * 1000) / 1000 }));
    return true;
  } catch {
    return false;
  }
}

/** What is actually drawn: a split that does not fit (< 760 px) collapses to the script alone. */
export function effectiveMode(mode: LayoutMode, width: number): LayoutMode {
  return mode === "split" && width < SPLIT_MIN_WIDTH ? "script" : mode;
}

export const nudgeRatio = (ratio: number, delta: number): number => clampRatio(Math.round((ratio + delta) * 1000) / 1000);

/** Ratio for a pointer at `x`, given the left edge and total width of the script + video columns. */
export function ratioFromPointer(x: number, left: number, width: number): number {
  return width > 0 ? clampRatio((x - left) / width) : RATIO_DEFAULT;
}

/** Keys `1`/`2`/`3` pick a mode, `[`/`]` move the divider. Returns the next state, or null when the key is not ours. */
export function layoutKey(key: string, s: LayoutState): LayoutState | null {
  switch (key) {
    case "1": return { ...s, mode: "video" };
    case "2": return { ...s, mode: "split" };
    case "3": return { ...s, mode: "script" };
    case "[": return { mode: "split", ratio: nudgeRatio(s.ratio, -RATIO_SHORTCUT_STEP) };
    case "]": return { mode: "split", ratio: nudgeRatio(s.ratio, RATIO_SHORTCUT_STEP) };
    default: return null;
  }
}
