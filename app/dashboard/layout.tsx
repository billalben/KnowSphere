import type { ReactNode } from "react";

import { requireUser } from "@/app/data/user/require-user";
import { DemoBanner } from "@/components/demo/DemoBanner";
import { AppShell } from "@/components/layout/AppShell";
import { isDemoRole } from "@/lib/demo/roles";

import { dashboardNav } from "./_components/dashboard-nav";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { role } = (await requireUser()).user;

  return (
    <AppShell
      nav={dashboardNav}
      title="My Learning"
      banner={role && isDemoRole(role) ? <DemoBanner role={role} /> : null}
    >
      {children}
    </AppShell>
  );
}
