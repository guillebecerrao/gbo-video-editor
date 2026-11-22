import { useEffect } from "react";
import { keyboardInset } from "../lib/viewport";

/**
 * Publishes the height covered by the virtual keyboard as `--kb-inset` on <html>, following
 * `window.visualViewport` (resize and scroll). Only active when `enabled` (the phone layout).
 */
export function useKeyboardInset(enabled: boolean): void {
  useEffect(() => {
    const vv = window.visualViewport;
    const root = document.documentElement;
    if (!enabled || !vv) return;
    const update = () => root.style.setProperty("--kb-inset", `${keyboardInset(window.innerHeight, vv)}px`);
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      root.style.removeProperty("--kb-inset");
    };
  }, [enabled]);
}
