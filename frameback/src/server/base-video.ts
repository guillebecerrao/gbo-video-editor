/**
 * BL-101 (rework 2): the stem of the video an asset request starts from — ALWAYS with its `_vNN`, or null.
 * PROTOCOL §10.9: when the video is final, `baseVideo` is the final's versioned stem (the `_final` suffix is only a
 * name, the version lives in the manifest pointer `finals.<piece>.video.from`). Never a stem without a version:
 * the agent would have to guess "latest", which is exactly what the server froze it to avoid.
 */
import { promises as fsp } from "node:fs";
import path from "node:path";
import { resolveLayout, pieceDirs, type ProjectManifest } from "../core/project.js";

const VERSIONED = /_v(\d{2,})$/;
const VIDEO_EXT = /\.(mp4|mov|webm|mkv)$/i;
const stemOf = (rel: string): string => path.posix.basename(rel).replace(/\.[A-Za-z0-9]+$/, "");

export async function resolveBaseVideo(projectReal: string, manifest: ProjectManifest | null | undefined, piece: string, file: string | null): Promise<string | null> {
  if (!file) return null;
  const stem = stemOf(file);
  if (VERSIONED.test(stem) && !stem.endsWith("_final")) return stem;
  // 1. the final's pointer: `finals.<piece>.video.from` names the delivered version that was approved
  const ptr = (manifest?.finals?.[piece] as Record<string, { from?: unknown } | undefined> | undefined)?.video;
  if (typeof ptr?.from === "string") {
    const s = stemOf(ptr.from);
    if (VERSIONED.test(s)) return s;
  }
  // 2. missing or broken pointer: highest `<base>_vNN` video in the piece folder, the flat deliveries and their previous
  const base = stem.replace(/_final$/, "");
  const layout = resolveLayout(manifest);
  const d = pieceDirs(layout, piece);
  const dirs = [d.deliveries, d.previous, layout.deliveries, `${layout.deliveries}/${layout.previous}`];
  let best: { n: number; stem: string } | null = null;
  for (const rel of dirs) {
    let names: string[];
    try { names = await fsp.readdir(path.join(projectReal, rel)); } catch { continue; }
    for (const n of names) {
      if (!VIDEO_EXT.test(n)) continue;
      const s = n.replace(/\.[A-Za-z0-9]+$/, "");
      const m = VERSIONED.exec(s);
      if (!m || s.slice(0, m.index) !== base) continue;
      const num = Number(m[1]);
      if (!best || num > best.n) best = { n: num, stem: s };
    }
  }
  return best?.stem ?? null;
}
