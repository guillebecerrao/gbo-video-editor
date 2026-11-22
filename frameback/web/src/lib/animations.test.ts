import { describe, expect, it } from "vitest";
import type { Comment, Script } from "@core/schema";
import { animationBlocks, animationCommentCounts, animEnd, animKindLabel, knownAnimKind } from "./animations";

const script = {
  animations: [
    { id: "a2", kind: "zoom", label: "Zoom", start: 9 },
    { id: "a1", kind: "lower_third", label: "Name", start: 2, end: 5 },
    { id: "a3", kind: "weird-kind", label: "X", start: 2, end: 2 },
  ],
} as unknown as Script;

describe("animations row (BL-079)", () => {
  it("orders blocks by start, ties keep script order; no script or no animations: no row", () => {
    expect(animationBlocks(script).map((a) => a.id)).toEqual(["a1", "a3", "a2"]);
    expect(animationBlocks(null)).toEqual([]);
    expect(animationBlocks({ animations: [] } as unknown as Script)).toEqual([]);
  });
  it("a block without a real end is a point", () => {
    expect(animEnd(script.animations[0])).toBeNull();
    expect(animEnd(script.animations[1])).toBe(5);
    expect(animEnd(script.animations[2])).toBeNull();
  });
  it("labels and unknown kinds", () => {
    expect(animKindLabel("lower_third")).toBe("Lower third");
    expect(animKindLabel("weird-kind")).toBe("Weird kind");
    expect(knownAnimKind("weird-kind")).toBe("other");
  });
  it("counts comments per animation, ignoring other targets and missing ones", () => {
    const c = (id: string, t: unknown) => ({ id, anchor: { target: t } }) as unknown as Comment;
    const n = animationCommentCounts([
      c("c-1", { kind: "animation", id: "a1" }), c("c-2", { kind: "animation", id: "a1" }), c("c-3", { kind: "animation", id: "a2", missing: true }),
      c("c-4", { kind: "section", id: "a1" }), c("c-5", undefined),
    ]);
    expect(n.get("a1")).toBe(2);
    expect(n.has("a2")).toBe(false);
  });
});
