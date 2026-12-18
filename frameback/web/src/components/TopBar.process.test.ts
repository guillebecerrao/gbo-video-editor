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
