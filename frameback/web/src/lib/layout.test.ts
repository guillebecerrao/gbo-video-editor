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
