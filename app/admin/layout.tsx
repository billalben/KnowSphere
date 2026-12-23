import type { ReactNode } from "react";

import { requireAdminView } from "@/app/data/admin/require-admin";
import { DemoBanner } from "@/components/demo/DemoBanner";
import { AppShell } from "@/components/layout/AppShell";

import { adminNav } from "./_components/admin-nav";

export const metadata = {
  title: { default: "Admin", template: "%s | KnowSphere Admin" },
};

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { user, isDemo } = await requireAdminView();

  return (
    <AppShell
      nav={adminNav}
      title="Admin Dashboard"
      banner={isDemo && user.role ? <DemoBanner role={user.role} /> : null}
    >
      {children}
    </AppShell>
  );
}
