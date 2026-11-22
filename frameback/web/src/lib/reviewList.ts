/**
 * Review list (BL-086) grouped by piece (BL-090): one group per piece (`yt`, `reel-1-hook`, …), in the project's piece
 * order (declared first, then by id), and the rows without a piece last ("Other videos"). Rows keep their order
 * (most recent first) inside each group. Pure.
 */
import type { ReviewableVideo } from "@core/api";

export interface ReviewGroup {
  /** null = rows without a piece */
  piece: string | null;
  rows: ReviewableVideo[];
}

export function groupByPiece(rows: ReviewableVideo[], pieceOrder: string[] = []): ReviewGroup[] {
  const groups = new Map<string | null, ReviewableVideo[]>();
  for (const r of rows) {
    const k = r.piece ?? null;
    (groups.get(k) ?? groups.set(k, []).get(k)!).push(r);
  }
  const rank = (p: string | null) => (p === null ? Number.MAX_SAFE_INTEGER : pieceOrder.includes(p) ? pieceOrder.indexOf(p) : pieceOrder.length);
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b) || (a ?? "").localeCompare(b ?? ""))
    .map(([piece, rows]) => ({ piece, rows }));
}

/** Headings are shown only when they say something: some row has a piece. */
export function showGroupHeadings(groups: ReviewGroup[]): boolean {
  return groups.some((g) => g.piece !== null);
}
