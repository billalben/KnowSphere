"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { LayoutGridIcon, TableIcon } from "lucide-react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  saveListPreference,
  VIEW_COOKIES,
  type ListArea,
  type ListView,
} from "@/lib/list-preferences";
import { cn } from "@/lib/utils";

interface ViewSwitchProps {
  area: ListArea;
  view: ListView;
  className?: string;
}

/** Table or cards. One choice covers every list in the area. */
export function ViewSwitch({ area, view, className }: ViewSwitchProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [shown, setShown] = useOptimistic(view);

  function change(next: ListView | undefined) {
    // Pressing the active button again reports no value.
    if (!next || next === shown) return;
    saveListPreference(VIEW_COOKIES[area], next);
    startTransition(() => {
      setShown(next);
      router.refresh();
    });
  }

  return (
    <ToggleGroup
      variant="outline"
      aria-label="View"
      aria-busy={isPending}
      value={[shown]}
      onValueChange={(values) => change(values[0] as ListView | undefined)}
      className={cn("shrink-0", className)}
    >
      <ToggleGroupItem
        value="table"
        aria-label="Table"
        title="Table"
        className="aria-pressed:text-primary"
      >
        <TableIcon />
      </ToggleGroupItem>
      <ToggleGroupItem
        value="cards"
        aria-label="Cards"
        title="Cards"
        className="aria-pressed:text-primary"
      >
        <LayoutGridIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
