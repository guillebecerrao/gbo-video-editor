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
