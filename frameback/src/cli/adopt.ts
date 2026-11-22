/** `frameback adopt <dir>` — print the adoption plan (dry-run). Never writes; applying is a separate step (N11). */
import { planAdopt, type AdoptPlanX } from "../core/adopt.js";

export function formatAdoptPlan(plan: AdoptPlanX): string {
  const L: string[] = [];
  const s = plan.summary;
  L.push(`adopt plan for ${plan.path}`);
  L.push(`status: ${plan.status}   planHash: ${plan.planHash}`);
  L.push(`${s.mkdirs} folder(s) to create · ${s.moves} move(s) · ${s.rewrites} review.json rewrite(s) · manifest: ${s.manifest ? "create proyecto.json" : "none"} · ${s.held} base(s) held · ${s.conflicts} conflict(s) · ${s.untouched} untouched`);
  const mkdirs = plan.ops.filter((o) => o.op === "mkdir");
  if (mkdirs.length) {
    L.push("", "CREATE");
    for (const o of mkdirs) L.push(`  mkdir  ${o.to}/`);
  }
  const moves = plan.ops.filter((o) => o.op === "move");
  const byGroup = new Map<string, typeof moves>();
  for (const o of moves) (byGroup.get(o.group) ?? byGroup.set(o.group, []).get(o.group)!).push(o);
  if (moves.length) {
    L.push("", "MOVE (never renamed; each unit travels with its sidecars and review/)");
    for (const [g, list] of byGroup) {
      L.push(`  ${g}`);
      for (const o of list) L.push(`    ${o.role.padEnd(7)} ${o.from}  ->  ${o.to}`);
    }
  }
  const rw = plan.ops.filter((o) => o.op === "rewrite-review");
  if (rw.length) {
    L.push("", "REWRITE review.json (relative paths; a .bak copy is kept)");
    for (const o of rw) {
      L.push(`  ${o.to}`);
      for (const e of o.edits ?? []) L.push(`    ${e.field}: ${e.from}  ->  ${e.to}`);
    }
  }
  const mf = plan.ops.find((o) => o.op === "write-manifest");
  if (mf) L.push("", `WRITE ${mf.to}`, ...JSON.stringify(mf.content, null, 2).split("\n").map((l) => `  ${l}`));
  if (plan.conflicts.length) {
    L.push("", "CONFLICTS (blocking: these are not moved)");
    for (const c of plan.conflicts) L.push(`  [${c.code}] ${c.path}${c.to ? `  ->  ${c.to}` : ""}: ${c.reason}`);
  }
  if (plan.untouched.length) {
    L.push("", "UNTOUCHED (left as is, decide by hand)");
    for (const u of plan.untouched) L.push(`  ${u.path}: ${u.reason}`);
  }
  if (plan.warnings.length) {
    L.push("", "WARNINGS");
    for (const w of plan.warnings) L.push(`  [${w.code}] ${w.path}: ${w.message}`);
  }
  L.push("", "Nothing was written.");
  return L.join("\n");
}

export async function adoptCommand(dir: string, o: { json?: boolean }): Promise<void> {
  const plan = await planAdopt(dir);
  console.log(o.json ? JSON.stringify(plan, null, 2) : formatAdoptPlan(plan));
}
