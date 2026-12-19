/**
 * BL-127: the words for a final reopened for changes. The state itself comes derived from the server (`FinalState`,
 * src/server/final-state.ts); the Review list, Publish and the top bar all take their text from here, so they agree.
 */
import type { ArtifactState, FinalState } from "@core/api";

export const REOPENED = "Reopened";

export const versionLabel = (v: number | null | undefined): string => (v == null ? "The approved version" : `v${String(v).padStart(2, "0")}`);

/** "v03 is still the final" */
export const stillFinal = (v: number | null | undefined): string => `${versionLabel(v)} is still the final`;

/** The version a final was copied from, where it is now (older servers: the pointer's `from`). */
export const finalSourceOf = (a: Pick<ArtifactState, "final" | "finalState">): string | null => a.finalState?.source ?? (a.final?.from || null);

/** Can "Keep as final" undo it? Not once a newer version was delivered: then one of them is approved. */
export const canKeep = (s: FinalState | null | undefined): boolean => !!s?.reopened && !s.reopened.newer;

/** Sent on the window when the event stream brings a change of the final (another device, another tab). */
export const FINAL_CHANGED = "frameback:final-changed";
export const isFinalEvent = (type: string): boolean => type.startsWith("review.final_");
