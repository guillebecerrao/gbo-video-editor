import { describe, expect, it } from "vitest";
import { CAPABILITY_ACTIONS, CAPABILITY_MATRIX, PRINCIPALS, can, capabilitiesOf, type CapabilityAction, type Principal } from "./capabilities.js";

/** EP-006 §9, written out independently of the implementation: [action, local, owner, reviewer]. */
const SPEC: [CapabilityAction, boolean, boolean, boolean][] = [
  ["review", true, true, true],
  ["projects.read", true, true, false],
  ["files.read", true, true, false],
  ["review.open", true, true, false],
  ["upload.raw", true, true, false],
  ["final.approve", true, true, false],
  ["adopt.plan", true, true, false],
  ["adopt.apply", true, false, false],
  ["adopt.undo", true, false, false],
  ["publish.package", true, true, false],
  ["project.create", true, true, false],
  ["folder.create", true, true, false],
  ["context.write", true, true, false],
  ["request.create", true, true, false],
  ["devices.manage", true, false, false],
  ["review.register", true, false, false],
  ["review.video-info", true, false, false],
  ["share.links", true, false, false],
  ["health", true, false, false],
  ["files.delete", false, false, false],
  ["files.move", false, false, false],
  ["files.rename", false, false, false],
  ["process.exec", false, false, false],
];

describe("can(principal, action) — EP-006 §9 matrix", () => {
  it("the spec table covers every action exactly once", () => {
    expect(SPEC.map(([a]) => a).sort()).toEqual([...CAPABILITY_ACTIONS].sort());
    expect(Object.keys(CAPABILITY_MATRIX).sort()).toEqual([...CAPABILITY_ACTIONS].sort());
  });

  for (const [action, local, owner, reviewer] of SPEC) {
    const expected: Record<Principal, boolean> = { local, owner, reviewer };
    for (const p of PRINCIPALS) {
      it(`${p} ${expected[p] ? "may" : "may not"} ${action}`, () => expect(can(p, action)).toBe(expected[p]));
    }
  }

  it("default deny: unknown principals, actions and prototype keys", () => {
    for (const p of [undefined, null, "", "admin", "LOCAL", "__proto__", "constructor", 1, {}]) {
      for (const a of CAPABILITY_ACTIONS) expect(can(p, a)).toBe(false);
    }
    for (const a of [undefined, null, "", "delete", "toString", "__proto__", "hasOwnProperty", "review ", 0]) {
      for (const p of PRINCIPALS) expect(can(p, a)).toBe(false);
    }
  });

  it("least privilege invariants", () => {
    for (const a of CAPABILITY_ACTIONS) {
      if (can("reviewer", a)) expect(can("owner", a)).toBe(true);
      if (can("owner", a)) expect(can("local", a)).toBe(true);
    }
    expect(capabilitiesOf("reviewer")).toEqual(["review"]);
    expect(capabilitiesOf("nobody")).toEqual([]);
    expect(capabilitiesOf("local")).not.toContain("process.exec");
  });

  it("the matrix is frozen", () => {
    expect(Object.isFrozen(CAPABILITY_MATRIX)).toBe(true);
    expect(Object.isFrozen(CAPABILITY_MATRIX.review)).toBe(true);
  });
});
