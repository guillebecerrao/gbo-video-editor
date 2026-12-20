/**
 * The numbers of published posts (BL-145; PROTOCOL §10.11), kept in the memory of this server only: never in a project nor in
 * a signed record. A post is asked about every half hour at most, whoever looks; with `force`, every minute. After a failure the
 * last answer stays. Posts are asked in lots, one question at a time per connection, so several pages share the answer.
 */
import type { PostMetrics } from "../../core/index.js";
import type { PublishError } from "./approved.js";
import { METRICS_LOT } from "./provider.js";

const KEEP_MS = 30 * 60_000;
const FORCE_MS = 60_000;
const MAX_POSTS = 5000;

type Row = PostMetrics["posts"][number];
interface Entry {
  /** last time it was asked, with or without an answer */
  askedAt: number;
  /** last time the provider answered */
  answeredAt: number | null;
  rows: Row[];
}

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

  constructor(private readonly now: () => number) {}

  entry(connectionId: string, ref: string): Entry | undefined {
    return this.entries.get(`${connectionId} ${ref}`);
  }

  /** Asks what is due. Answers why the last question of that connection failed, or null. */
  async read(source: MetricsSource, force: boolean): Promise<PublishError | null> {
    const before = this.turns.get(source.connectionId) ?? Promise.resolve();
    const turn = before.then(() => this.askDue(source, force));
    this.turns.set(source.connectionId, turn.catch(() => undefined));
    await turn;
    return this.errors.get(source.connectionId) ?? null;
  }

  private async askDue({ connectionId, refs, ask }: MetricsSource, force: boolean): Promise<void> {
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
        this.errors.delete(connectionId);
      } catch (e) {
        this.errors.set(connectionId, e as PublishError);
      }
      for (const ref of rows ? lot : due.slice(i)) {
        const old = this.entry(connectionId, ref);
        const news = rows?.filter((r) => r.ref === ref) ?? [];
        this.save(`${connectionId} ${ref}`, { askedAt, answeredAt: rows ? askedAt : old?.answeredAt ?? null, rows: news.length ? news : old?.rows ?? [] });
      }
      if (!rows) return; // the rest would fail too
    }
  }

  private save(key: string, entry: Entry): void {
    this.entries.delete(key);
    this.entries.set(key, entry);
    if (this.entries.size > MAX_POSTS) this.entries.delete(this.entries.keys().next().value!);
  }
}
