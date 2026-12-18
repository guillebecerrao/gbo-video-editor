// BL-100: "Process review" must not invite a send once the version is approved as final.
import { describe, expect, it } from "vitest";
import { APPROVED_AS_FINAL, processState } from "./TopBar";

describe("processState", () => {
  it("reviewing and not approved: enabled", () => {
    expect(processState("reviewing", false)).toEqual({ enabled: true, title: "Send everything to the agent" });
  });
  it("approved as final: disabled with the reason, whatever the review state", () => {
    for (const s of ["reviewing", "submitted", "delivered", "closed"] as const) {
      expect(processState(s, true)).toEqual({ enabled: false, title: APPROVED_AS_FINAL });
    }
    expect(APPROVED_AS_FINAL).toBe("Approved as final");
  });
  it("approval gone (another version became the final): back to normal", () => {
    expect(processState("reviewing", false).enabled).toBe(true);
  });
  it("already sent: disabled with the old reason", () => {
    expect(processState("submitted", false)).toEqual({ enabled: false, title: "This review was already sent" });
  });
});

// BL-105: a pending cover change counts like a comment, also on an approved final; it never enables a review already sent.
describe("processState with a pending cover change", () => {
  it("approved as final + cover pending + reviewing: enabled, with its own title", () => {
    expect(processState("reviewing", true, true)).toEqual({ enabled: true, title: "Send the cover change to the agent" });
  });
  it("approved as final, no cover change: still disabled (BL-100)", () => {
    expect(processState("reviewing", true, false)).toEqual({ enabled: false, title: APPROVED_AS_FINAL });
    expect(processState("reviewing", true)).toEqual({ enabled: false, title: APPROVED_AS_FINAL });
  });
  it("a review already sent stays closed to a new send, cover change or not", () => {
    expect(processState("submitted", true, true).enabled).toBe(false);
    expect(processState("submitted", false, true)).toEqual({ enabled: false, title: "This review was already sent" });
  });
  it("not approved: unchanged", () => {
    expect(processState("reviewing", false, true)).toEqual({ enabled: true, title: "Send everything to the agent" });
  });
});
