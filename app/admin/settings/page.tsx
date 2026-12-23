import { requireAdminView } from "@/app/data/admin/require-admin";
import { PageHeader } from "@/components/layout/PageHeader";
import { ListPreferencesCard } from "@/components/list/ListPreferencesCard";
import { readListPreferences } from "@/lib/read-list-preferences";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  await requireAdminView();
  const preferences = await readListPreferences("admin");

  return (
    <>
      <PageHeader title="Settings" />
      <ListPreferencesCard area="admin" {...preferences} />
    </>
  );
}
