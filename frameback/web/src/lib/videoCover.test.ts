import { describe, expect, it } from "vitest";
import { coverInvitation, coverLabel, pendingCover } from "./videoCover";

const c = (id: string, status: string, request: unknown) => ({ id, human: { status }, request }) as never;

describe("pendingCover", () => {
  it("is the open cover comment; resolved, deleted or other requests do not count", () => {
    expect(pendingCover([])).toBeNull();
    expect(pendingCover([c("c-1", "open", null), c("c-2", "open", { kind: "variants", count: 2 })])).toBeNull();
    expect(pendingCover([c("c-3", "verified", { kind: "cover", basedOn: "x_reel_cover-9x16_a_v01" })])).toBeNull();
    expect(pendingCover([c("c-4", "reopened", { kind: "cover", basedOn: "x_reel_cover-9x16_a_v01" })])).toEqual({ id: "c-4", basedOn: "x_reel_cover-9x16_a_v01" });
    expect(pendingCover([c("c-5", "open", { kind: "cover", basedOn: null })])).toEqual({ id: "c-5", basedOn: null });
  });
});

describe("labels", () => {
  it("coverLabel", () => {
    expect(coverLabel("ia_charla_reel_cover-9x16_b_v03")).toBe("Cover 9:16 · B · v03");
    expect(coverLabel("ia_charla_yt_thumb-16x9_v02")).toBe("Thumb 16:9 · v02");
    expect(coverLabel(null)).toBe("none");
    expect(coverLabel("something-else")).toBe("something-else");
  });
  it("coverInvitation leads to a regeneration and never says it starts by itself", () => {
    expect(coverInvitation("ia_charla_reel_cover-9x16_b_v03")).toBe("New cover chosen (Cover 9:16 · B · v03): regenerate the video with it.");
    expect(coverInvitation(null)).toContain("without a cover frame");
  });
});
