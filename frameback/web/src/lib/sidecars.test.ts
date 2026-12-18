import { describe, expect, it } from "vitest";
import type { ReloadSidecarsResult, SidecarsStatus } from "@core/api";
import { reloadSummary, sidecarNoticeText } from "./sidecars";

const st = (timeline: SidecarsStatus["timeline"]["state"], script: SidecarsStatus["script"]["state"]): SidecarsStatus => ({
  timeline: { state: timeline, file: "v.timeline.json" }, script: { state: script, file: "v.script.json" }, available: true,
});
const result = (over: Partial<ReloadSidecarsResult>): ReloadSidecarsResult => ({
  review: {} as ReloadSidecarsResult["review"], reloaded: { timeline: true, script: false }, comments: { kept: 0, moved: [], detached: [] }, warnings: [], ...over,
});

describe("late sidecars wording (BL-119)", () => {
  it("names what is new or updated", () => {
    expect(sidecarNoticeText(st("new", "none"))).toBe("New transcript available.");
    expect(sidecarNoticeText(st("same", "changed"))).toBe("Updated script available.");
    expect(sidecarNoticeText(st("new", "new"))).toBe("New transcript and script available.");
    expect(sidecarNoticeText(st("changed", "new"))).toBe("New transcript and script available.");
  });

  it("says what happened to the comments, and flags detached ones", () => {
    expect(reloadSummary(result({}))).toEqual({ text: "Loaded the new transcript.", tone: "info" });
    expect(reloadSummary(result({ reloaded: { timeline: false, script: true }, comments: { kept: 2, moved: ["c-0003"], detached: [] } })).text)
      .toBe("Loaded the new script. 3 comments on the script kept their place.");
    const d = reloadSummary(result({ comments: { kept: 1, moved: [], detached: ["c-0002"] } }));
    expect(d).toEqual({ text: "Loaded the new transcript. 1 comment on the script kept its place. 1 comment no longer matches the new text and is marked detached.", tone: "warn" });
    expect(reloadSummary(result({ reloaded: { timeline: false, script: false }, warnings: ["v.timeline.json could not be loaded: x"] })))
      .toEqual({ text: "Nothing was loaded. v.timeline.json could not be loaded: x", tone: "warn" });
  });
});
