/** BL-123: what a review's comments ask of the owner, from the existing comment states only. */
import { describe, expect, it } from "vitest";
import type { Comment } from "./schema.js";
import { awaitsAnswer, awaitsVerification, tallyComments } from "./review-tally.js";
import { isUnansweredQuestion } from "./store.js";

type C = Pick<Comment, "human" | "agent" | "thread" | "carriedFrom">;
const c = (o: { human?: Comment["human"]["status"]; agent?: Comment["agent"]["status"]; appliedIn?: string | null; thread?: Comment["thread"]; carried?: boolean } = {}): C => ({
  human: { status: o.human ?? "open", revision: 1 },
  agent: { status: o.agent ?? "pending", plan: null, reply: null, appliedIn: o.appliedIn ?? null, seenRevision: null, updatedAt: null },
  thread: o.thread ?? [],
  carriedFrom: o.carried ? { review: "demo_v1", id: "c-0001" } : null,
});
const ask = (asks: boolean | undefined) => [{ author: "agent" as const, at: "2026-12-01T00:00:00.000Z", text: "?", ...(asks === undefined ? {} : { asks }) }];
const human = [{ author: "human" as const, at: "2026-12-01T00:00:01.000Z", text: "yes" }];

describe("tallyComments", () => {
  it("counts each state once, deleted excluded", () => {
    const t = tallyComments(
      [
        c(), // new: to process
        c({ human: "deleted" }),
        c({ carried: true, agent: "applied" }), // to verify
        c({ carried: true, agent: "pending" }), // carried but never applied: nothing to verify, not "to process" either
        c({ agent: "needs_info" }), // to answer
        c({ thread: ask(true) }), // to answer (explicit question), not to process
        c({ human: "verified", agent: "applied" }), // resolved
        c({ human: "resolved_by_human" }), // resolved
        c({ agent: "applied" }), // applied here (not carried): resolved
        c({ agent: "in_progress" }),
      ],
      "reviewing",
    );
    expect(t).toEqual({ total: 9, open: 7, resolved: 3, toVerify: 1, toAnswer: 2, toProcess: 1, needsSince: expect.any(String) });
  });

  it("nothing is 'to process' once the review was sent", () => {
    expect(tallyComments([c(), c()], "submitted").toProcess).toBe(0);
    expect(tallyComments([c(), c()], "reviewing").toProcess).toBe(2);
  });

  it("an answered question no longer waits on the owner", () => {
    expect(tallyComments([c({ agent: "needs_info", thread: [...ask(true), ...human] })], "reviewing").toAnswer).toBe(0);
  });

  it("awaitsAnswer follows the store's rule (BL-073), informative replies never count", () => {
    for (const x of [c(), c({ agent: "needs_info" }), c({ thread: ask(true) }), c({ thread: ask(false) }), c({ thread: ask(undefined) }), c({ agent: "needs_info", thread: [...ask(true), ...human] })]) {
      expect(awaitsAnswer(x)).toBe(isUnansweredQuestion(x));
    }
  });

  it("awaitsVerification: carried, open, applied (status or appliedIn)", () => {
    expect(awaitsVerification(c({ carried: true, appliedIn: "demo_v2" }))).toBe(true);
    expect(awaitsVerification(c({ carried: true, agent: "applied", human: "verified" }))).toBe(false);
    expect(awaitsVerification(c({ agent: "applied" }))).toBe(false);
  });
});
