/**
 * The demo accounts have roles of their own, so every `role === "admin"` check
 * refuses them unless code deliberately lets them in.
 */
export const DEMO_ADMIN_ROLE = "demo-admin";
export const DEMO_LEARNER_ROLE = "demo-learner";

type Role = string | null | undefined;

export function isDemoRole(role: Role): boolean {
  return role === DEMO_ADMIN_ROLE || role === DEMO_LEARNER_ROLE;
}

/** Whether to offer links to the admin area. The server checks again. */
export function canViewAdmin(role: Role): boolean {
  return role === "admin" || role === DEMO_ADMIN_ROLE;
}
