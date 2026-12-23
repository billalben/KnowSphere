"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PAGE_SIZE_COOKIE,
  PAGE_SIZES,
  saveListPreference,
} from "@/lib/list-preferences";

interface PageSizeSelectProps {
  value: number;
  /** Called once the choice is saved. */
  onSaved: (pageSize: number) => void;
  id?: string;
}

export function PageSizeSelect({ value, onSaved, id }: PageSizeSelectProps) {
  return (
    <Select
      value={String(value)}
      onValueChange={(next) => {
        const pageSize = Number(next);
        if (!pageSize || pageSize === value) return;
        saveListPreference(PAGE_SIZE_COOKIE, pageSize);
        onSaved(pageSize);
      }}
    >
      <SelectTrigger id={id} size="sm" aria-label="Rows per page">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {PAGE_SIZES.map((size) => (
          <SelectItem key={size} value={String(size)}>
            {size}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
