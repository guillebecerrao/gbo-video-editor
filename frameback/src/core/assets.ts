/**
 * Publishing asset reviews (EP-004, BL-057, PROTOCOL §10) — pure helpers of the contract: where an asset review lives,
 * and which anchors, requests and choices fit the subject of a review. The server (P2), CLI/MCP (P6) and UI (P3/P4)
 * use them; nothing here touches the disk.
 */
import type { AssetName } from "./project.js";
import type { PostBlock } from "./post.js";
import { validateCopyTarget } from "./post.js";
import { subjectKindOf, type Anchor, type CommentRequest, type Review } from "./schema.js";

export type AssetProblemCode = "invalid_target" | "invalid_request" | "invalid_choice";
export interface AssetProblem {
  code: AssetProblemCode;
  reason: string;
}

const problem = (code: AssetProblemCode, reason: string): AssetProblem => ({ code, reason });

/**
 * Review id (= review folder name, PROTOCOL §1) of the asset review a versioned asset file belongs to: its stem
 * without the variant letter, so every variant of one artifact + version shares one review.
 * `ia_charla_reel-1-hook_cover-9x16_b_v02.jpg` → `ia_charla_reel-1-hook_cover-9x16_v02`;
 * `…_post_v01.md` → `…_post_v01`. Null for videos, finals and names without a version.
 */
export function assetReviewStem(asset: Pick<AssetName, "artifact" | "variant" | "version" | "stem">): string | null {
  if (asset.artifact === "video" || asset.version == null) return null;
  if (!asset.variant) return asset.stem;
  const stripped = asset.stem.replace(new RegExp(`_${asset.variant}(_v[0-9]{2,})$`), "$1");
  return stripped === asset.stem ? null : stripped;
}

/**
 * Variant id of an asset file inside its image-set: its letter, or `a` for a lone file without a letter
 * (`…_thumb-16x9_v02.jpg`). Null for the post text and videos.
 */
export function variantIdOf(asset: Pick<AssetName, "artifact" | "variant">): string | null {
  if (asset.artifact === "video" || asset.artifact === "post") return null;
  return asset.variant ?? "a";
}

/**
 * Does this anchor fit the review's subject? (Shapes are already enforced by the schema.)
 * - video review: no `image` / `copy` targets (script targets are checked against the script, PROTOCOL §8.6);
 * - image-set: a general comment (`scope: "video"` = the whole set) or an `image` target on this artifact and one of
 *   its variants (with or without region); nothing timed, no script target;
 * - post: a general comment (the whole post) or a `copy` target that fits the parsed post (`validateCopyTarget`).
 * `post` = the blocks of the review's post text (required to check a `copy` target).
 */
export function validateAssetAnchor(review: Pick<Review, "subject">, anchor: Anchor, post?: readonly PostBlock[] | null): AssetProblem | null {
  const subject = review.subject;
  const kind = anchor.target?.kind;
  if (!subject || subject.kind === "video") {
    if (kind === "image" || kind === "copy") return problem("invalid_target", `a ${kind} target is only allowed in a ${kind === "image" ? "image-set" : "post"} review`);
    return null;
  }
  if (anchor.scope === "video") return null;
  const t = anchor.target;
  if (subject.kind === "image-set") {
    if (!t || t.kind !== "image") return problem("invalid_target", "an image-set review accepts a general comment or an image target (no time, no script)");
    if (t.id !== subject.artifact) return problem("invalid_target", `this review is about ${subject.artifact}, not ${t.id}`);
    if (!subject.variants.some((v) => v.id === t.variant)) return problem("invalid_target", `variant "${t.variant}" does not exist in this review`);
    return null;
  }
  if (!t || t.kind !== "copy") return problem("invalid_target", "a post review accepts a general comment or a copy target (no time, no script)");
  if (!post) return problem("invalid_target", "the post text of this review could not be read");
  const why = validateCopyTarget(post, t);
  return why ? problem("invalid_target", why) : null;
}

/** A request (`Comment.request`) fits only an image-set review; `basedOn` must be one of its variants. */
export function validateCommentRequest(review: Pick<Review, "subject">, request: CommentRequest | null | undefined): AssetProblem | null {
  if (request == null) return null;
  const subject = review.subject;
  if (subject?.kind !== "image-set") return problem("invalid_request", `a ${request.kind} request is only allowed in an image-set review`);
  if (request.basedOn != null && !subject.variants.some((v) => v.id === request.basedOn)) {
    return problem("invalid_request", `basedOn: variant "${request.basedOn}" does not exist in this review`);
  }
  return null;
}

/** `POST /api/reviews/:rid/choice {variant}`: image-set reviews only; `null` clears the choice. */
export function validateChoice(review: Pick<Review, "subject">, variant: string | null): AssetProblem | null {
  const subject = review.subject;
  if (subject?.kind !== "image-set") return problem("invalid_choice", `a ${subjectKindOf(review)} review has no variants to choose from`);
  if (variant === null) return null;
  if (!subject.variants.some((v) => v.id === variant)) return problem("invalid_choice", `variant "${variant}" does not exist in this review`);
  return null;
}
