import type { ReactNode } from "react";

import { requireAdmin } from "@/app/data/admin/require-admin";
import { AppShell } from "@/components/layout/AppShell";

import { adminNav } from "./_components/admin-nav";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdmin();

  return (
    <AppShell nav={adminNav} title="Admin Dashboard">
      {children}
    </AppShell>
  );
}
