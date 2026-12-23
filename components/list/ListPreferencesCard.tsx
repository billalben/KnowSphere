"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ListIcon } from "lucide-react";
import { toast } from "sonner";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ListArea, ListView } from "@/lib/list-preferences";

import { PageSizeSelect } from "./PageSizeSelect";
import { ViewSwitch } from "./ViewSwitch";

interface ListPreferencesCardProps {
  area: ListArea;
  view: ListView;
  pageSize: number;
}

export function ListPreferencesCard({
  area,
  view,
  pageSize,
}: ListPreferencesCardProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <ListIcon className="size-4 text-primary" />
          Lists
        </CardTitle>
        <CardDescription>
          How lists open. Saved in this browser only.
        </CardDescription>
      </CardHeader>
      <CardContent className="divide-y rounded-lg border bg-muted/30 px-4 mx-6">
        <div className="flex items-center justify-between gap-4 py-4">
          <div className="space-y-0.5">
            <p className="text-sm font-medium">Rows per page</p>
            <p className="text-xs text-muted-foreground">
              Used by every list on the site.
            </p>
          </div>
          <PageSizeSelect
            value={pageSize}
            onSaved={(next) => {
              toast.success(`Lists now show ${next} per page`);
              startTransition(() => router.refresh());
            }}
          />
        </div>
        <div className="flex items-center justify-between gap-4 py-4">
          <div className="space-y-0.5">
            <p className="text-sm font-medium">View</p>
            <p className="text-xs text-muted-foreground">
              {area === "admin"
                ? "Table or cards, for the admin lists."
                : "Table or cards, for your courses and the catalog."}
            </p>
          </div>
          <ViewSwitch area={area} view={view} />
        </div>
      </CardContent>
    </Card>
  );
}
