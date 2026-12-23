import "server-only";

import { auth } from "@/lib/auth";
import { DemoRestrictedError } from "@/lib/demo/demo-restricted-error";
import { DEMO_ADMIN_ROLE } from "@/lib/demo/roles";
import { env } from "@/lib/env";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/**
 * For anything that changes data or hands out private data. Refuses the demo
 * admin; call it outside try/catch so the browser can say why.
 */
export async function requireAdmin() {
  const session = await getSession();

  if (!session?.user) return redirect("/login");
  if (session.user.role === DEMO_ADMIN_ROLE) throw new DemoRestrictedError();
  if (session.user.role !== "admin") return redirect("/not-admin");

  return session;
}

/** For route handlers, which answer with a status instead of redirecting. */
export async function getAdminSession() {
  const session = await getSession();
  return session?.user.role === "admin" ? session : null;
}

/**
 * For showing admin pages. Also lets the read-only demo admin in, so callers
 * must leave out private data when `isDemo` is true, and never write.
 */
export async function requireAdminView() {
  const session = await getSession();

  if (!session?.user) return redirect("/login");

  const isDemo = env.DEMO_MODE && session.user.role === DEMO_ADMIN_ROLE;
  if (session.user.role !== "admin" && !isDemo) return redirect("/not-admin");

  return { ...session, isDemo };
}
