/**
 * Orders the answers that write the review on screen (BL-127). Several requests can be in flight at once and land in any
 * order, so each one carries the event `seq` of its data (`lastSeq` of the bundle, `X-Frameback-Seq` elsewhere):
 * - a GET reads the seq BEFORE its data: the data holds at least every change up to it;
 * - a mutation reads it AFTER writing: a GET with that seq or a later one holds the mutation.
 * One `SeqGate` per thing on screen (the comments, the bundle); both endpoints feed the gate of the comments.
 */
import type { Comment } from "@core/schema";
import { isAlive, upsertComment } from "./comments";

export type Verdict =
  /** put it on screen */
  | "take"
  /** something newer is on screen already: drop it */
  | "old"
  /** it misses a local change: drop it and make sure a fresh one is asked for */
  | "behind";

/** After this many repeated requests in a row below what we expect, the server's log went back (recreated review): trust it. */
const MAX_TRIES = 3;

export class SeqGate {
  /** seq of the fetched data on screen, and which request brought it */
  have = 0;
  private from = 0;
  /** seq of the last local change applied on top: older answers may miss it */
  private floor = 0;
  /** seq of the last event that changes this data */
  private want = 0;
  private dropped = false;
  private tries = 0;
  private trustFrom = Infinity;

  /** An event changed this data. */
  expect(seq: number): void {
    if (seq > this.want) { this.want = seq; this.allowRetries(); }
  }

  /** A local change is on screen. */
  applied(seq: number): void {
    if (seq > this.floor) { this.floor = seq; this.allowRetries(); }
  }

  /** The screen lacks an event, or an answer was dropped and nothing newer came: a fresh one is due. */
  get behind(): boolean {
    return this.dropped || this.have < this.want;
  }

  /** The newest seq on screen, fetched or local. */
  get newest(): number {
    return Math.max(this.have, this.floor);
  }

  allowRetries(): void {
    this.tries = 0;
    this.trustFrom = Infinity;
  }

  /** Which retry comes now (1, 2, 3), or null when they ran out. `nextRequest`: the counter that request will get, or less. */
  nextTry(nextRequest: number): number | null {
    if (this.tries >= MAX_TRIES) return null;
    if (++this.tries === MAX_TRIES) this.trustFrom = nextRequest;
    return this.tries;
  }

  /** `request`: a counter taken when the request started; it breaks the tie between two answers with the same seq. */
  judge(seq: number, request: number): Verdict {
    if (request >= this.trustFrom && seq < Math.max(this.want, this.floor)) {
      this.want = this.floor = seq;
    } else if (seq < this.floor) {
      this.dropped = true;
      return "behind";
    } else if (seq < this.have || (seq === this.have && request < this.from)) return "old";
    this.have = seq;
    this.from = request;
    this.dropped = false;
    if (!this.behind) this.allowRetries();
    return "take";
  }
}

/**
 * A comment returned by a mutation, over the list on screen. Returns the same list when the answer arrives late: the
 * list already holds a newer write of that comment, or already lost it (`removedAt`: comments deleted here, by id).
 */
export function applyLocalComment(list: Comment[], c: Comment, seq: number | undefined, have: number, removedAt: Map<string, string>): Comment[] {
  const current = list.find((x) => x.id === c.id);
  if (current && c.updatedAt < current.updatedAt) return list;
  if (!isAlive(c)) removedAt.set(c.id, c.updatedAt);
  else if (!current && ((seq !== undefined && seq <= have) || (removedAt.get(c.id) ?? "") > c.updatedAt)) return list;
  return upsertComment(list, c);
}
