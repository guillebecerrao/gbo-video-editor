/**
 * Capabilities as pure code (EP-006 §9): `can(principal, action)`. The matrix is the contract in src/core/api.ts
 * (CAPABILITY_MATRIX), shared with the UI. N3 adds the middleware that maps each route to one action before the
 * route runs; the reviewer allowlist of share.ts (`remoteAllowed`) stays as is and is checked in addition.
 *
 * Default: deny. Unknown principals, unknown actions and prototype keys are denied.
 */
import { CAPABILITY_ACTIONS, CAPABILITY_MATRIX, PRINCIPALS, type CapabilityAction, type Principal } from "../core/api.js";

export { CAPABILITY_ACTIONS, CAPABILITY_MATRIX, PRINCIPALS };
export type { CapabilityAction, Principal };

export function isPrincipal(v: unknown): v is Principal {
  return typeof v === "string" && (PRINCIPALS as readonly string[]).includes(v);
}

export function isCapabilityAction(v: unknown): v is CapabilityAction {
  return typeof v === "string" && (CAPABILITY_ACTIONS as readonly string[]).includes(v);
}

/** May `principal` perform `action`? Total function: anything unexpected → false. */
export function can(principal: unknown, action: unknown): boolean {
  if (!isPrincipal(principal) || !isCapabilityAction(action)) return false;
  return CAPABILITY_MATRIX[action][principal] === true;
}

/** Every action `principal` may perform (for GET /api/me). */
export function capabilitiesOf(principal: unknown): CapabilityAction[] {
  return CAPABILITY_ACTIONS.filter((a) => can(principal, a));
}
