/** Pure helpers of "Ask the agent" (EP-005 R5, PROTOCOL §11). */
import type { AgentRequestKind, AgentRequestState, AgentRequestView } from "@core/api";

export const MAX_TEXT_BYTES = 16 * 1024;
export const MAX_REFS = 20;

export const KIND_LABELS: Record<AgentRequestKind, string> = {
  start: "Start the project",
  "first-version": "First version",
  variants: "Variants",
  other: "Something else",
  generate: "Generate an asset",
  redo: "Redo an asset",
};

export const STATE_LABELS: Record<AgentRequestState, string> = {
  pending: "Pending",
  picked: "Taken",
  done: "Done",
  declined: "Declined",
  invalid: "Unreadable status",
};

export function textBytes(s: string): number {
  return new TextEncoder().encode(s.replace(/\r\n?/g, "\n").trim()).length;
}

/** The text to paste into the agent session the human opens himself (Frameback never starts it). */
export function sessionPrompt(projectPath: string, dir: string): string {
  return [
    `Project: ${projectPath} (inside the Frameback root)`,
    `Read ${dir}/ and take the pending requests (Frameback PROTOCOL §11): mark each one picked, do it, then done or declined.`,
  ].join("\n");
}

/** "2 pending · 1 taken" for the bar; "" when there is nothing to report. */
export function summarize(list: AgentRequestView[]): string {
  const n = (s: AgentRequestState) => list.filter((r) => r.state === s).length;
  const parts: string[] = [];
  if (n("pending")) parts.push(`${n("pending")} pending`);
  if (n("picked")) parts.push(`${n("picked")} taken`);
  if (!parts.length && list.length) parts.push(`${list.length} request${list.length === 1 ? "" : "s"}, none open`);
  return parts.join(" · ");
}
