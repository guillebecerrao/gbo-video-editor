/** Loads a review bundle and keeps comments, review state and versions live through the event stream. */
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReviewBundle } from "@core/api";
import type { Comment, Review } from "@core/schema";
import { api, seqOf } from "../api/client";
import { openEventStream } from "../api/events";
import { FINAL_CHANGED, isFinalEvent } from "../lib/finalState";
import { SeqGate, applyLocalComment } from "../lib/reviewOrder";

export type ReviewData =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; bundle: ReviewBundle; review: Review; comments: Comment[]; live: boolean };

export interface ReviewApi {
  data: ReviewData;
  /** Apply a comment returned by a mutation right away (the event stream confirms it later). */
  applyComment: (c: Comment) => void;
  applyReview: (r: Review) => void;
}

const REFRESH_DEBOUNCE_MS = 80;

/** Keep the script object stable across bundle refreshes, so the script pane keeps its view and scroll. */
const sameJson = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);
const VIDEO_CHECK_MS = 10_000;

type Ready = Extract<ReviewData, { status: "ready" }>;

export function useReview(rid: string): ReviewApi {
  const [data, setData] = useState<ReviewData>({ status: "loading" });
  const live = useRef<Pick<ReviewApi, "applyComment" | "applyReview"> | null>(null);

  const applyComment = useCallback((c: Comment) => live.current?.applyComment(c), []);
  const applyReview = useCallback((r: Review) => live.current?.applyReview(r), []);

  useEffect(() => {
    let cancelled = false;
    let stopStream = () => {};
    // Every writer goes through `put`, on the latest state: answers land in any order and are judged by their seq
    // (lib/reviewOrder.ts), never by when they arrive.
    let now: Ready | null = null;
    const put = (next: Ready) => {
      if (cancelled || next === now) return;
      now = next;
      setData(next);
    };
    const commentsGate = new SeqGate();
    const bundleGate = new SeqGate();
    const removedAt = new Map<string, string>();
    let requests = 0;
    let videoFrom = 0;
    setData({ status: "loading" });

    const takeComments = (d: Ready, comments: Comment[], seq: number, request: number): Ready =>
      (commentsGate.judge(seq, request) === "take" ? { ...d, comments } : d);

    /**
     * Debounced refetch. When the screen is still behind after an answer (dropped, failed or short of an event) and no
     * newer request is on its way, it asks again: three times at most, with growing delays.
     */
    const fetcher = (gate: SeqGate, load: (request: number) => Promise<void>) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      let latest = 0;
      let busy = false; // the latest request has not answered
      const schedule = (delay = REFRESH_DEBOUNCE_MS) => {
        clearTimeout(timer);
        timer = setTimeout(async () => {
          timer = undefined;
          const request = latest = ++requests;
          busy = true;
          const failed = await load(request).then(() => false, () => true);
          if (request === latest) busy = false;
          catchUp(failed && request === latest);
        }, delay);
      };
      const catchUp = (force = false) => {
        if (cancelled || timer !== undefined || busy || !(force || gate.behind)) return;
        const n = gate.nextTry(requests + 1);
        if (n !== null) schedule(REFRESH_DEBOUNCE_MS * 2 ** n);
      };
      return { schedule, catchUp, stop: () => clearTimeout(timer) };
    };

    const commentsFetch = fetcher(commentsGate, async (request) => {
      const comments = await api.comments(rid);
      if (now) put(takeComments(now, comments, seqOf(comments) ?? commentsGate.have, request));
    });
    // The timeline can be large and changes only when its sidecar is re-frozen (BL-119): kept unless review.timeline changed.
    const bundleFetch = fetcher(bundleGate, async (request) => {
      const b = await api.bundle(rid);
      if (!now) return;
      let d = takeComments(now, b.comments, b.lastSeq, request);
      const { newest } = bundleGate;
      if (bundleGate.judge(b.lastSeq, request) === "take") {
        // a local change without an event (video info) has no seq of its own: its date tells
        const review = b.lastSeq <= newest && b.review.updatedAt < d.review.updatedAt ? d.review : b.review;
        d = {
          ...d, review,
          bundle: {
            ...d.bundle, ...b,
            timeline: sameJson(d.bundle.review.timeline, b.review.timeline) ? d.bundle.timeline : b.timeline,
            script: sameJson(d.bundle.script, b.script) ? d.bundle.script : b.script,
            videoStatus: request < videoFrom ? d.bundle.videoStatus : b.videoStatus,
          },
        };
        videoFrom = Math.max(videoFrom, request);
      }
      put(d);
      commentsFetch.catchUp();
    });

    live.current = {
      applyComment: (c) => {
        if (!now) return;
        const seq = seqOf(c);
        const comments = applyLocalComment(now.comments, c, seq, commentsGate.have, removedAt);
        if (comments === now.comments) return;
        commentsGate.applied(seq ?? commentsGate.have);
        put({ ...now, comments });
      },
      applyReview: (review) => {
        if (!now || review.updatedAt < now.review.updatedAt) return;
        bundleGate.applied(seqOf(review) ?? bundleGate.have);
        put({ ...now, review });
      },
    };

    api.bundle(rid).then(
      (bundle) => {
        if (cancelled) return;
        const request = ++requests;
        commentsGate.judge(bundle.lastSeq, request);
        bundleGate.judge(bundle.lastSeq, request);
        put({ status: "ready", bundle, review: bundle.review, comments: bundle.comments, live: false });
        stopStream = openEventStream(rid, bundle.lastSeq, {
          onConnection: (on) => {
            if (now) put({ ...now, live: on });
            if (!on) return;
            // back online: what failed meanwhile is asked for again (the stream replays the events it missed)
            for (const [gate, fetch] of [[commentsGate, commentsFetch], [bundleGate, bundleFetch]] as const) {
              gate.allowRetries();
              fetch.catchUp();
            }
          },
          onEvent: (e) => {
            // BL-127: approved, reopened or kept elsewhere: the project frame re-reads its facts
            if (isFinalEvent(e.type)) window.dispatchEvent(new Event(FINAL_CHANGED));
            // EP-004 (BL-059): a variant chosen elsewhere (another device, the agent's view) changes the review too
            const [gate, fetch] = e.type.startsWith("review.") || e.type === "choice.set" ? [bundleGate, bundleFetch] : [commentsGate, commentsFetch];
            gate.expect(e.seq);
            fetch.schedule();
          },
        });
      },
      (err: Error) => {
        if (!cancelled) setData({ status: "error", message: err.message });
      },
    );

    // The file can change without any event: poll cheaply and re-check when the tab regains focus.
    const checkVideo = async () => {
      const request = ++requests;
      try {
        const videoStatus = await api.videoStatus(rid);
        if (!now || request < videoFrom) return;
        videoFrom = request;
        if (now.bundle.videoStatus?.changed !== videoStatus.changed) put({ ...now, bundle: { ...now.bundle, videoStatus } });
      } catch { /* the next tick tries again */ }
    };
    const videoTimer = setInterval(checkVideo, VIDEO_CHECK_MS);
    window.addEventListener("focus", checkVideo);

    return () => {
      clearInterval(videoTimer);
      window.removeEventListener("focus", checkVideo);
      cancelled = true;
      live.current = null;
      commentsFetch.stop();
      bundleFetch.stop();
      stopStream();
    };
  }, [rid]);

  return { data, applyComment, applyReview };
}
