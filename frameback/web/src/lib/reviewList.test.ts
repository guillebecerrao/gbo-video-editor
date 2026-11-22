import { describe, expect, it } from "vitest";
import type { ReviewableVideo } from "@core/api";
import { groupByPiece, showGroupHeadings } from "./reviewList";

const row = (file: string, piece: string | null): ReviewableVideo => ({
  file,
  name: file.split("/").pop()!,
  dir: file.includes("/") ? file.slice(0, file.lastIndexOf("/")) : "",
  size: 1,
  mtime: null,
  version: null,
  piece,
  rid: null,
  review: null,
  missing: false,
  openable: true,
  activityAt: null,
});

describe("groupByPiece (BL-090)", () => {
  it("groups by piece in the declared order, undeclared by id, no piece last; keeps row order", () => {
    const rows = [
      row("edit/x_v2.mp4", null),
      row("entregas/reel-2-consejo/a_b_reel-2-consejo_v02.mp4", "reel-2-consejo"),
      row("entregas/yt/a_b_yt_v03.mp4", "yt"),
      row("entregas/reel-1-hook/a_b_reel-1-hook_v02.mp4", "reel-1-hook"),
      row("entregas/reel-1-hook/anteriores/a_b_reel-1-hook_v01.mp4", "reel-1-hook"),
    ];
    const g = groupByPiece(rows, ["yt", "reel-1-hook"]);
    expect(g.map((x) => x.piece)).toEqual(["yt", "reel-1-hook", "reel-2-consejo", null]);
    expect(g[1].rows.map((r) => r.file)).toEqual(["entregas/reel-1-hook/a_b_reel-1-hook_v02.mp4", "entregas/reel-1-hook/anteriores/a_b_reel-1-hook_v01.mp4"]);
    expect(showGroupHeadings(g)).toBe(true);
  });
  it("a legacy project without pieces is one group without heading", () => {
    const g = groupByPiece([row("edit/reel_v3.mp4", null), row("reel_v1.mp4", null)]);
    expect(g).toHaveLength(1);
    expect(showGroupHeadings(g)).toBe(false);
    expect(groupByPiece([])).toEqual([]);
  });
});
