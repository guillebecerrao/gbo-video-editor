/**
 * Layout breakpoints, in one place. Keep in sync with the `@media` blocks in styles.css:
 *   mobile  (portrait phone)  <= 700px   one column, bottom sheet, action bar
 *   tablet  701px - 1100px    today's two-column layout, narrower side panel
 *   desktop >= 1101px         unchanged
 */
export const MOBILE_QUERY = "(max-width: 700px)";
/** Devices without hover (touch): hide keyboard hints and shortcut help. */
export const NO_HOVER_QUERY = "(hover: none)";
/**
 * Phone held sideways (BL-028): short and landscape. Video fills the screen, controls overlay it and the
 * comments open as a side panel. Keep in sync with the second query of the phone `@media` in styles.css.
 */
export const LANDSCAPE_QUERY = "(orientation: landscape) and (max-height: 500px) and (max-width: 1000px) and (pointer: coarse)";
