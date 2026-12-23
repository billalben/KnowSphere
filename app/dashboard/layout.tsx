import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/AppShell";

import { dashboardNav } from "./_components/dashboard-nav";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell nav={dashboardNav} title="My Learning">
      {children}
    </AppShell>
  );
}
