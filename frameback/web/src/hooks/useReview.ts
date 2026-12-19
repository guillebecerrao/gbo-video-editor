/** Loads a review bundle and keeps comments, review state and versions live through the event stream. */
import { useCallback, useEffect, useState } from "react";
import type { ReviewBundle } from "@core/api";
import type { Comment, Review } from "@core/schema";
import { api } from "../api/client";
import { openEventStream } from "../api/events";
import { upsertComment } from "../lib/comments";
import { FINAL_CHANGED, isFinalEvent } from "../lib/finalState";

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

export function useReview(rid: string): ReviewApi {
  const [data, setData] = useState<ReviewData>({ status: "loading" });

  const applyComment = useCallback((c: Comment) => {
    setData((d) => (d.status === "ready" ? { ...d, comments: upsertComment(d.comments, c) } : d));
  }, []);
  const applyReview = useCallback((review: Review) => {
    setData((d) => (d.status === "ready" ? { ...d, review } : d));
  }, []);

  useEffect(() => {
    let cancelled = false;
    let stopStream = () => {};
    let commentsTimer: ReturnType<typeof setTimeout> | undefined;
    let bundleTimer: ReturnType<typeof setTimeout> | undefined;
    setData({ status: "loading" });

    // The timeline can be large and changes only when its sidecar is re-frozen (BL-119): kept unless review.timeline changed.
    const refreshComments = () => {
      clearTimeout(commentsTimer);
      commentsTimer = setTimeout(async () => {
        try {
          const comments = await api.comments(rid);
          if (!cancelled) setData((d) => (d.status === "ready" ? { ...d, comments } : d));
        } catch { /* the next event or reconnect refreshes again */ }
      }, REFRESH_DEBOUNCE_MS);
    };
    const refreshBundle = () => {
      clearTimeout(bundleTimer);
      bundleTimer = setTimeout(async () => {
        try {
          const b = await api.bundle(rid);
          if (!cancelled) {
            setData((d) => (d.status === "ready"
              ? {
                ...d, review: b.review, comments: b.comments,
                bundle: {
                  ...d.bundle, ...b,
                  // BL-119: the timeline changes only when its sidecar is re-frozen (review.timeline then changes too)
                  timeline: sameJson(d.bundle.review.timeline, b.review.timeline) ? d.bundle.timeline : b.timeline,
                  script: sameJson(d.bundle.script, b.script) ? d.bundle.script : b.script,
                },
              }
              : d));
          }
        } catch { /* ditto */ }
      }, REFRESH_DEBOUNCE_MS);
    };

    api.bundle(rid).then(
      (bundle) => {
        if (cancelled) return;
        setData({ status: "ready", bundle, review: bundle.review, comments: bundle.comments, live: false });
        stopStream = openEventStream(rid, bundle.lastSeq, {
          onConnection: (live) => setData((d) => (d.status === "ready" ? { ...d, live } : d)),
          onEvent: (e) => {
            // BL-127: approved, reopened or kept elsewhere: the project frame re-reads its facts
            if (isFinalEvent(e.type)) window.dispatchEvent(new Event(FINAL_CHANGED));
            // EP-004 (BL-059): a variant chosen elsewhere (another device, the agent's view) changes the review too
            if (e.type.startsWith("review.") || e.type === "choice.set") refreshBundle();
            else refreshComments();
          },
        });
      },
      (err: Error) => {
        if (!cancelled) setData({ status: "error", message: err.message });
      },
    );

    // The file can change without any event: poll cheaply and re-check when the tab regains focus.
    const checkVideo = async () => {
      try {
        const videoStatus = await api.videoStatus(rid);
        if (!cancelled) setData((d) => (d.status === "ready" && d.bundle.videoStatus?.changed !== videoStatus.changed
          ? { ...d, bundle: { ...d.bundle, videoStatus } } : d));
      } catch { /* the next tick tries again */ }
    };
    const videoTimer = setInterval(checkVideo, VIDEO_CHECK_MS);
    window.addEventListener("focus", checkVideo);

    return () => {
      clearInterval(videoTimer);
      window.removeEventListener("focus", checkVideo);
      cancelled = true;
      clearTimeout(commentsTimer);
      clearTimeout(bundleTimer);
      stopStream();
    };
  }, [rid]);

  return { data, applyComment, applyReview };
}
