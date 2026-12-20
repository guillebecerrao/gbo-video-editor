/**
 * The numbers of published posts (BL-145; PROTOCOL §10.11), kept in memory and in `$FRAMEBACK_HOME/publish-metrics.json` (0600:
 * numbers, dates and ids only), to have them after a restart: never in a project nor in a signed record. A post is asked about every half hour at most, whoever looks; with `force`, every minute. After a failure the
 * last answer stays. Posts are asked in lots, one question at a time per connection, so several pages share the answer.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { CONNECTION_ID, PostMetrics } from "../../core/index.js";
import { assertPrivateHome, tightenPrivate, withFileLock, writePrivateJson } from "../home-file.js";
import type { PublishError } from "./approved.js";
import { METRICS_LOT } from "./provider.js";

const KEEP_MS = 30 * 60_000;
const FORCE_MS = 60_000;
const MAX_POSTS = 5000;
export const METRICS_FILE = "publish-metrics.json";
const MAX_FILE_BYTES = 2 * 1024 * 1024;

type Row = PostMetrics["posts"][number];
interface Entry {
  /** last time it was asked, with or without an answer */
  askedAt: number;
  /** last time the provider answered */
  answeredAt: number | null;
  rows: Row[];
}

const SavedPost = z.object({ connectionId: z.string().regex(CONNECTION_ID), ref: z.string().max(200), /** a date in milliseconds */ answeredAt: z.number().int().nonnegative().max(8.64e15), rows: PostMetrics.shape.posts });
/** Post by post: one that is not valid does not take the others along. */
const Saved = z.object({ version: z.literal(1), posts: z.array(z.unknown()).max(MAX_POSTS).transform((list) => list.flatMap((p) => SavedPost.safeParse(p).data ?? [])) });

export interface MetricsSource {
  connectionId: string;
  refs: string[];
  /** throws `PublishError` */
  ask(refs: string[]): Promise<PostMetrics>;
}

export class MetricsCache {
  private readonly entries = new Map<string, Entry>();
  private readonly turns = new Map<string, Promise<unknown>>();
  private readonly errors = new Map<string, PublishError>();

  private loaded: Promise<void> | null = null;

  /** `root`: the projects; nothing is saved when `file` is inside them */
  constructor(private readonly now: () => number, private readonly file: string, private readonly root?: string) {}

  /** What an earlier run left. Before `entry`; `read` does it by itself. Never throws. */
  load(): Promise<void> {
    return (this.loaded ??= this.merge());
  }

  /** Takes from the file what is newer than in memory (another server may share it). A damaged or too large file counts as none. */
  private async merge(): Promise<void> {
    try {
      await tightenPrivate(this.file);
      const st = await fs.stat(this.file);
      if (!st.isFile() || st.size > MAX_FILE_BYTES) return;
      for (const { connectionId, ref, answeredAt, rows } of Saved.parse(JSON.parse(await fs.readFile(this.file, "utf8"))).posts) {
        const mine = this.entry(connectionId, ref);
        if (answeredAt > this.now() || (mine && (mine.answeredAt ?? 0) >= answeredAt)) continue;
        this.save(`${connectionId} ${ref}`, { askedAt: Math.max(answeredAt, mine?.askedAt ?? 0), answeredAt, rows });
      }
    } catch {
      // there is none, or it cannot be used: the numbers are asked again
    }
  }

  /** Only what the provider answered, the newest that fits. Without a place to save it, it stays in memory. */
  private async store(): Promise<void> {
    try {
      await assertPrivateHome(path.dirname(this.file), this.root);
      await withFileLock(this.file, async () => {
        await this.merge();
        const posts: z.infer<typeof SavedPost>[] = [];
        let size = 100;
        for (const [key, { answeredAt, rows }] of [...this.entries].sort((a, b) => (b[1].answeredAt ?? 0) - (a[1].answeredAt ?? 0))) {
          if (answeredAt === null) continue;
          const [connectionId, ref] = key.split(" ");
          const post = { connectionId, ref, answeredAt, rows };
          size += Buffer.byteLength(JSON.stringify([[post]], null, 2)) + 2; // as indented as in the file
          if (size > MAX_FILE_BYTES) break;
          posts.push(post);
        }
        await writePrivateJson(this.file, { version: 1, posts });
      });
    } catch (e) {
      process.stderr.write(`frameback: the numbers of the published posts could not be saved (${(e as NodeJS.ErrnoException).code ?? "refused"})\n`);
    }
  }

  entry(connectionId: string, ref: string): Entry | undefined {
    return this.entries.get(`${connectionId} ${ref}`);
  }

  /** One question about numbers at a time per connection; the ones of the history (BL-152) too. */
  inTurn<T>(connectionId: string, fn: () => Promise<T>): Promise<T> {
    const turn = (this.turns.get(connectionId) ?? Promise.resolve()).then(fn);
    this.turns.set(connectionId, turn.catch(() => undefined));
    return turn;
  }

  /** Asks what is due. Answers why the last question of that connection failed, or null. */
  async read(source: MetricsSource, force: boolean): Promise<PublishError | null> {
    await this.inTurn(source.connectionId, async () => {
      await this.load();
      if (await this.askDue(source, force)) await this.store();
    });
    return this.errors.get(source.connectionId) ?? null;
  }

  /** Did the provider answer something new? */
  private async askDue({ connectionId, refs, ask }: MetricsSource, force: boolean): Promise<boolean> {
    let answered = false;
    const due = [...new Set(refs)].filter((ref) => {
      const e = this.entry(connectionId, ref);
      return !e || this.now() - e.askedAt >= (force ? FORCE_MS : KEEP_MS);
    });
    for (let i = 0; i < due.length; i += METRICS_LOT) {
      const lot = due.slice(i, i + METRICS_LOT);
      const askedAt = this.now();
      let rows: Row[] | null = null;
      try {
        rows = (await ask(lot)).posts;
        answered = true;
        this.errors.delete(connectionId);
      } catch (e) {
        this.errors.set(connectionId, e as PublishError);
      }
      for (const ref of rows ? lot : due.slice(i)) {
        const old = this.entry(connectionId, ref);
        const news = rows?.filter((r) => r.ref === ref) ?? [];
        this.save(`${connectionId} ${ref}`, { askedAt, answeredAt: rows ? askedAt : old?.answeredAt ?? null, rows: news.length ? news : old?.rows ?? [] });
      }
      if (!rows) break; // the rest would fail too
    }
    return answered;
  }

  private save(key: string, entry: Entry): void {
    this.entries.delete(key);
    this.entries.set(key, entry);
    if (this.entries.size > MAX_POSTS) this.entries.delete(this.entries.keys().next().value!);
  }
}
