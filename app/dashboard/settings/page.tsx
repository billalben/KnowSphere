import { SettingsIcon } from "lucide-react";

import { getMyCertificateVisibility } from "@/app/data/user/get-my-certificate-visibility";
import { ListPreferencesCard } from "@/components/list/ListPreferencesCard";
import { readListPreferences } from "@/lib/read-list-preferences";

import { CertificateVisibilityCard } from "./_components/CertificateVisibilityCard";

export const metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const [showCertificatesPublicly, listPreferences] = await Promise.all([
    getMyCertificateVisibility(),
    readListPreferences("learner"),
  ]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure your learning preferences and privacy.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 pt-2">
          <SettingsIcon className="size-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Privacy
          </h2>
        </div>
        <CertificateVisibilityCard
          initialValue={showCertificatesPublicly}
        />
      </div>

      <div className="space-y-4">
        <h2 className="pt-2 text-sm font-semibold tracking-wider text-muted-foreground uppercase">
          Display
        </h2>
        <ListPreferencesCard area="learner" {...listPreferences} />
      </div>
    </div>
  );
}
