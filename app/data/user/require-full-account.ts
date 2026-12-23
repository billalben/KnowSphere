import "server-only";

import { DemoRestrictedError } from "@/lib/demo/demo-restricted-error";
import { DEMO_LEARNER_ROLE, isDemoRole } from "@/lib/demo/roles";

import { requireUser } from "./require-user";

/**
 * A signed-in person with an account of their own. The demo accounts are
 * shared, so whatever they post would be public and anonymous.
 * Call it outside try/catch so the browser can say why it was refused.
 */
export async function requireFullAccount() {
  const session = await requireUser();
  if (isDemoRole(session.user.role)) throw new DemoRestrictedError();
  return session;
}

/** Also allows the demo learner, whose changes are undone at the next sign-in. */
export async function requireLearner() {
  const session = await requireUser();
  if (
    isDemoRole(session.user.role) &&
    session.user.role !== DEMO_LEARNER_ROLE
  ) {
    throw new DemoRestrictedError();
  }
  return session;
}
