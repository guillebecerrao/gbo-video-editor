/** Thin typed wrapper over the HTTP contract in src/core/api.ts. */
import type {
  FilesListResponse, FilesSort, ApproveFinalPreview, ApproveFinalRequest, ApproveFinalResponse,
  Comment, CommentPatch, CreateCommentRequest, HumanStatus, OpenReviewRequest, OpenReviewResponse, ProjectDetail, ProjectsResponse, Review, ReviewBundle, ReviewPresence, ReviewSummary, ScriptVersionDoc, ScriptVersionList, VideoInfo, VideoStatus, Waveform,
} from "@core/api";

import { filesListUrl } from "../lib/files";

export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
  }
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Cannot reach the Frameback server. Is it still running?", 0, "network");
  }
  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    let code: string | undefined;
    try {
      const data = (await res.json()) as { error?: string; code?: string };
      if (data.error) message = data.error;
      code = data.code;
    } catch { /* non-JSON error body */ }
    throw new ApiError(message, res.status, code);
  }
  return (await res.json()) as T;
}

const r = (rid: string) => `/api/reviews/${encodeURIComponent(rid)}`;
const c = (rid: string, id: string) => `${r(rid)}/comments/${id}`;

export const api = {
  /** Owner / local only: a reviewer link answers 403 (that is how the UI knows not to draw the project frame). */
  projects: () => request<ProjectsResponse>("GET", "/api/projects"),
  project: (path: string) => request<ProjectDetail>("GET", `/api/project?path=${encodeURIComponent(path)}`),
  openReview: (body: OpenReviewRequest) => request<OpenReviewResponse>("POST", "/api/project/open-review", body),
  /** EP-006 N6: one page of a project directory (owner / local only). */
  projectFiles: (path: string, dir: string, opts: { cursor?: string | null; sort?: FilesSort } = {}) =>
    request<FilesListResponse>("GET", filesListUrl(path, dir, opts)),
  /** EP-006 N9: preview (writes nothing) and approval of a versioned file as final (owner / local only). */
  approveFinalPreview: (body: Omit<ApproveFinalRequest, "dryRun" | "acknowledgeOpen">) =>
    request<ApproveFinalPreview>("POST", "/api/project/final", { ...body, dryRun: true }),
  approveFinal: (body: Omit<ApproveFinalRequest, "dryRun">) => request<ApproveFinalResponse>("POST", "/api/project/final", body),
  listReviews: () => request<ReviewSummary[]>("GET", "/api/reviews"),
  bundle: (rid: string) => request<ReviewBundle>("GET", r(rid)),
  scriptVersions: (rid: string) => request<ScriptVersionList>("GET", `${r(rid)}/script-versions`),
  scriptVersion: (rid: string, id: string) => request<ScriptVersionDoc>("GET", `${r(rid)}/script-versions/${encodeURIComponent(id)}`),
  videoStatus: (rid: string) => request<VideoStatus>("GET", `${r(rid)}/video-status`),
  comments: (rid: string) => request<Comment[]>("GET", `${r(rid)}/comments`),
  createComment: (rid: string, body: CreateCommentRequest) => request<Comment>("POST", `${r(rid)}/comments`, body),
  patchComment: (rid: string, id: string, patch: CommentPatch) => request<Comment>("PATCH", c(rid, id), patch),
  setStatus: (rid: string, id: string, status: HumanStatus) => request<Comment>("POST", `${c(rid, id)}/status`, { status }),
  deleteComment: (rid: string, id: string) => request<Comment>("DELETE", c(rid, id)),
  reply: (rid: string, id: string, text: string) => request<Comment>("POST", `${c(rid, id)}/thread`, { text }),
  acceptProposal: (rid: string, id: string, revision: number) => request<Comment>("POST", `${c(rid, id)}/accept-proposal`, { revision }),
  submit: (rid: string) => request<Review>("POST", `${r(rid)}/submit`),
  /** BL-077: is an agent listening to this review, and how far it has read. */
  presence: (rid: string) => request<ReviewPresence>("GET", `${r(rid)}/presence`),
  reopen: (rid: string) => request<Review>("POST", `${r(rid)}/reopen`),
  videoInfo: (rid: string, info: Partial<Omit<VideoInfo, "file">>) => request<Review>("POST", `${r(rid)}/video-info`, info),
  /** The waveform is optional (needs ffmpeg on the server): any failure means "no waveform". */
  async waveform(rid: string, buckets: number): Promise<Waveform | null> {
    try {
      return await request<Waveform>("GET", `${r(rid)}/waveform?buckets=${buckets}`);
    } catch {
      return null;
    }
  },
};

export const snapshotUrl = (rid: string, commentId: string, cacheBust?: string | null) =>
  `/media/${encodeURIComponent(rid)}/snapshots/${commentId}.jpg${cacheBust ? `?v=${encodeURIComponent(cacheBust)}` : ""}`;
