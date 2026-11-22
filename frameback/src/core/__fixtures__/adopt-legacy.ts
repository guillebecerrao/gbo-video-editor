/**
 * Synthetic legacy project layouts for the adopt planner (EP-006 N10). Shape only: tiny placeholder bytes, fixed mtimes
 * (so `planHash` is reproducible), nothing copied from a real project. Built into a temp dir by the caller.
 */
import { mkdirSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import path from "node:path";

const EPOCH = new Date("2026-11-01T12:00:00Z");

/** write a file (creating parents) with a fixed mtime */
export function put(root: string, rel: string, body: string | object = "x"): string {
  const abs = path.join(root, ...rel.split("/"));
  mkdirSync(path.dirname(abs), { recursive: true });
  writeFileSync(abs, typeof body === "string" ? body : JSON.stringify(body, null, 2));
  utimesSync(abs, EPOCH, EPOCH);
  return abs;
}

export function review(root: string, dir: string, stem: string, extra: Record<string, unknown> = {}, comments = 0): void {
  put(root, `${dir}/review/${stem}/review.json`, {
    schemaVersion: 1,
    id: `rv-${stem}`,
    video: { file: `../../${stem}.mp4` },
    timeline: { file: "timeline.json", origin: "edl", sourceFile: "../../edl.json" },
    state: "open",
    round: 1,
    createdAt: "2026-11-01T12:00:00.000Z",
    updatedAt: "2026-11-01T12:00:00.000Z",
    ...extra,
  });
  put(root, `${dir}/review/${stem}/timeline.json`, { tracks: [] });
  for (let i = 1; i <= comments; i++) put(root, `${dir}/review/${stem}/comments/c${i}.json`, { id: `c${i}`, body: "comment" });
}

/**
 * Layout A (flat edit/): RAW/, edit/reel_v1..v3 with srt/timeline sidecars, review/<stem>/ for each, _reemplazados/,
 * a thumbnail/ subfolder with versioned covers and loose workshop files.
 */
export function buildFlatReel(parent: string, folder = "2026-11-10_ia_reel-demo"): string {
  const root = path.join(parent, folder);
  put(root, "brief.md", "# brief");
  put(root, "RAW/cam-a-001.mp4");
  put(root, "RAW/cam-b-001.mp4");
  put(root, "RAW/audio/voz-001.wav");
  put(root, "RAW/.DS_Store");
  for (const v of [1, 2, 3]) put(root, `edit/reel_v${v}.mp4`, `video ${v}`);
  put(root, "edit/reel_v2.srt", "1");
  put(root, "edit/reel_v3.srt", "1");
  put(root, "edit/reel_v3.timeline.json", { tracks: [] });
  review(root, "edit", "reel_v1", { nextVideo: "../../reel_v2.mp4" }, 1);
  review(root, "edit", "reel_v2", { previous: "rv-reel_v1", nextVideo: "../../reel_v3.mp4" }, 2);
  review(root, "edit", "reel_v3", { previous: "rv-reel_v2" }, 0);
  put(root, "edit/_reemplazados/reel_v0.mp4");
  put(root, "edit/thumbnail/cover_A_v1.png");
  put(root, "edit/thumbnail/cover_A_v1.json", {});
  put(root, "edit/edl.json", {});
  put(root, "edit/cut_energy.py", "print()");
  put(root, "edit/notes.txt", "n");
  put(root, "edit/voice.wav");
  put(root, "edit/.DS_Store");
  return root;
}

/** Layout B (`edit/` with a preview + EDL/timeline sidecars, a final candidate and a loose cover). */
export function buildPreviewMadre(parent: string, folder = "2026-11-12_marca-personal_charla"): string {
  const root = path.join(parent, folder);
  put(root, "brief.md");
  put(root, "RAW/cam-a-001.mp4");
  put(root, "edit/preview_madre_v2.mp4");
  put(root, "edit/preview_madre_v3.mp4");
  put(root, "edit/preview_madre_v3.srt");
  put(root, "edit/preview_madre_v3.timeline.json", { tracks: [] });
  put(root, "edit/edl.json", {});
  put(root, "edit/edl/part1.json", {});
  put(root, "edit/transcript.json", {});
  put(root, "edit/final_charla_v4.mp4");
  put(root, "edit/cover_charla_v2.png");
  put(root, "edit/cover_charla_v2.json", {});
  put(root, "edit/check_frames.sh", "#!/bin/sh");
  review(root, "edit", "preview_madre_v3", {}, 3);
  return root;
}

export { symlinkSync };
