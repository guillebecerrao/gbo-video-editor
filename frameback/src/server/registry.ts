/** The set of reviews a running server is willing to serve. Nothing outside it is ever readable over HTTP. */
import path from "node:path";
import { locateMovedReview, reviewDirForVideo, reviewExists } from "../core/index.js";
import { assertVideoFile, prepareReview, realPathSync, type PrepareOptions, type PreparedReview } from "./prepare.js";

export interface RegistryEntry {
  rid: string;
  videoPath: string;
  reviewDir: string;
}

export class Registry {
  private readonly entries = new Map<string, RegistryEntry>();
  /** registrations run one at a time so rid allocation and review creation never interleave */
  private queue: Promise<unknown> = Promise.resolve();

  get(rid: string): RegistryEntry | undefined {
    return this.entries.get(rid);
  }

  byVideo(videoPath: string): RegistryEntry | undefined {
    // compare real paths: the same file reached through a symlink (or /var vs /private/var) is one review
    const abs = realPathSync(videoPath);
    return [...this.entries.values()].find((e) => realPathSync(e.videoPath) === abs);
  }

  list(): RegistryEntry[] {
    return [...this.entries.values()];
  }

  /**
   * Re-point entries whose video moved (adopt apply / undo, BL-053): `moved(videoPath)` returns the new path or null.
   * The rid stays, so open tabs keep working. Returns how many entries changed.
   */
  relocate(moved: (videoPath: string) => string | null): number {
    let n = 0;
    for (const e of this.entries.values()) {
      const to = moved(e.videoPath);
      if (!to || to === e.videoPath) continue;
      e.videoPath = to;
      e.reviewDir = reviewDirForVideo(to);
      n++;
    }
    return n;
  }

  /**
   * BL-094: an entry whose review dir vanished because the video was archived after it was registered gets re-pointed
   * to where its video and review live now (found by name and id). The rid stays. No-op when the review dir is there.
   */
  async refresh(entry: RegistryEntry): Promise<RegistryEntry> {
    if (await reviewExists(entry.reviewDir)) return entry;
    const moved = await locateMovedReview(entry.videoPath, entry.reviewDir);
    if (moved) {
      entry.videoPath = moved.video;
      entry.reviewDir = moved.reviewDir;
    }
    return entry;
  }

  /** Register (and open/create the review of) a video. Idempotent per video path. */
  register(videoPath: string, opts: PrepareOptions = {}): Promise<{ entry: RegistryEntry; prepared: PreparedReview }> {
    const run = this.queue.then(() => this.registerNow(videoPath, opts));
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async registerNow(videoPath: string, opts: PrepareOptions) {
    const video = await assertVideoFile(videoPath);
    const prepared = await prepareReview(video, opts);
    const known = this.byVideo(video);
    if (known) return { entry: known, prepared };
    const stem = path.basename(video, path.extname(video));
    let rid = stem;
    for (let n = 2; this.entries.has(rid); n++) rid = `${stem}-${n}`;
    const entry: RegistryEntry = { rid, videoPath: video, reviewDir: reviewDirForVideo(video) };
    this.entries.set(rid, entry);
    return { entry, prepared };
  }
}
