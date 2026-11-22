import { describe, expect, it } from "vitest";
import { decidePhoneLandscape, type LayoutInput } from "./layout";

const base: LayoutInput = { viewportW: 390, viewportH: 844, coarse: true, keyboardOpen: false };
const d = (o: Partial<LayoutInput>) => decidePhoneLandscape({ ...base, ...o });

describe("decidePhoneLandscape", () => {
  it("portrait phone: no", () => expect(d({ orientationType: "portrait-primary" })).toBe(false));
  it("real landscape phone: yes", () => expect(d({ orientationType: "landscape-primary", viewportW: 932, viewportH: 430 })).toBe(true));
  it("landscape-secondary counts too", () => expect(d({ orientationType: "landscape-secondary", viewportW: 844, viewportH: 390 })).toBe(true));
  it("portrait + keyboard shrinking the layout viewport to 390x330 stays portrait (the bug)", () => {
    expect(d({ orientationType: "portrait-primary", viewportW: 390, viewportH: 330, keyboardOpen: true })).toBe(false);
  });
  it("same with a viewport wider than tall", () => {
    expect(d({ orientationType: "portrait-primary", viewportW: 430, viewportH: 300, keyboardOpen: true })).toBe(false);
  });
  it("legacy window.orientation when screen.orientation is missing", () => {
    expect(d({ legacyAngle: 0, viewportW: 430, viewportH: 300, keyboardOpen: true })).toBe(false);
    expect(d({ legacyAngle: -90, viewportW: 932, viewportH: 430 })).toBe(true);
  });
  it("no orientation API, keyboard closed: viewport shape decides", () => {
    expect(d({ viewportW: 932, viewportH: 430 })).toBe(true);
    expect(d({ viewportW: 390, viewportH: 844 })).toBe(false);
  });
  it("no orientation API, keyboard open: keeps the previous decision", () => {
    expect(d({ viewportW: 430, viewportH: 300, keyboardOpen: true, previous: false })).toBe(false);
    expect(d({ viewportW: 932, viewportH: 200, keyboardOpen: true, previous: true })).toBe(true);
  });
  it("landscape with the keyboard open stays landscape", () => {
    expect(d({ orientationType: "landscape-primary", viewportW: 932, viewportH: 180, keyboardOpen: true })).toBe(true);
  });
  it("never on desktop or tablet", () => {
    expect(d({ coarse: false, orientationType: "landscape-primary", viewportW: 900, viewportH: 400 })).toBe(false);
    expect(d({ orientationType: "landscape-primary", viewportW: 1180, viewportH: 820 })).toBe(false);
  });
});

import {
  clampRatio, defaultLayout, effectiveMode, layoutKey, LAYOUT_KEY, nudgeRatio, parseLayout, ratioFromPointer,
  readLayout, writeLayout, RATIO_DEFAULT, RATIO_MAX, RATIO_MIN, type KeyValueStore,
} from "./layout";

describe("script layout state (BL-036)", () => {
  it("clamps the ratio to 0.25-0.75 and defaults garbage", () => {
    expect(clampRatio(0.1)).toBe(RATIO_MIN);
    expect(clampRatio(0.9)).toBe(RATIO_MAX);
    expect(clampRatio(0.5)).toBe(0.5);
    expect(clampRatio(NaN)).toBe(RATIO_DEFAULT);
    expect(clampRatio("0.5")).toBe(RATIO_DEFAULT);
  });
  it("default mode depends on the script; ratio is 40 %", () => {
    expect(defaultLayout(true)).toEqual({ mode: "split", ratio: 0.4 });
    expect(defaultLayout(false)).toEqual({ mode: "video", ratio: 0.4 });
  });
  it("parses what it wrote and rejects the rest", () => {
    const fb = defaultLayout(true);
    expect(parseLayout('{"mode":"script","ratio":0.6}', fb)).toEqual({ mode: "script", ratio: 0.6 });
    expect(parseLayout('{"mode":"bogus","ratio":5}', fb)).toEqual({ mode: "split", ratio: RATIO_MAX });
    expect(parseLayout("not json", fb)).toEqual(fb);
    expect(parseLayout(null, fb)).toEqual(fb);
    expect(parseLayout("null", fb)).toEqual(fb);
  });
  it("persists and restores through a store", () => {
    const m = new Map<string, string>();
    const store: KeyValueStore = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
    expect(writeLayout({ mode: "script", ratio: 0.55 }, store)).toBe(true);
    expect(m.has(LAYOUT_KEY)).toBe(true);
    expect(readLayout(false, store)).toEqual({ mode: "script", ratio: 0.55 });
  });
  it("falls back when storage throws, or is missing", () => {
    const bad: KeyValueStore = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("full"); } };
    expect(readLayout(true, bad)).toEqual(defaultLayout(true));
    expect(writeLayout({ mode: "split", ratio: 0.4 }, bad)).toBe(false);
    expect(readLayout(false, null)).toEqual(defaultLayout(false));
    expect(writeLayout({ mode: "split", ratio: 0.4 }, null)).toBe(false);
  });
  it("split collapses to script below 760 px", () => {
    expect(effectiveMode("split", 759)).toBe("script");
    expect(effectiveMode("split", 760)).toBe("split");
    expect(effectiveMode("video", 500)).toBe("video");
  });
  it("nudges and pointer ratios stay clamped", () => {
    expect(nudgeRatio(0.4, 0.02)).toBe(0.42);
    expect(nudgeRatio(0.26, -0.05)).toBe(RATIO_MIN);
    expect(ratioFromPointer(500, 100, 1000)).toBe(0.4);
    expect(ratioFromPointer(5000, 100, 1000)).toBe(RATIO_MAX);
    expect(ratioFromPointer(0, 100, 0)).toBe(RATIO_DEFAULT);
  });
  it("mode transitions by key", () => {
    const s = { mode: "split" as const, ratio: 0.4 };
    expect(layoutKey("1", s)?.mode).toBe("video");
    expect(layoutKey("3", s)?.mode).toBe("script");
    expect(layoutKey("2", { mode: "script", ratio: 0.6 })).toEqual({ mode: "split", ratio: 0.6 });
    expect(layoutKey("]", { mode: "video", ratio: 0.4 })).toEqual({ mode: "split", ratio: 0.45 });
    expect(layoutKey("[", s)?.ratio).toBe(0.35);
    expect(layoutKey("z", s)).toBeNull();
  });
});
