import Link from "next/link";
import { ChevronDownIcon, ExternalLinkIcon, HistoryIcon } from "lucide-react";

import type { tActivityItem } from "@/app/data/admin/activity-types";
import { RowMenu } from "@/components/list/RowMenu";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import {
  ACTIVITY_PRESENTATION,
  type ActivityTone,
} from "@/lib/activity/activity-actions";
import { formatFieldValue } from "@/lib/activity/changes";

import { entityHref, readMetadata } from "../_lib/metadata";

const TONE_CLASSES: Record<ActivityTone, string> = {
  neutral: "bg-secondary text-secondary-foreground",
  positive: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  destructive: "bg-destructive/10 text-destructive",
};

const VISIBLE_DIFFS_COLLAPSED = 6;

type DiffEntry =
  | {
      kind: "scalar";
      label: string;
      from: unknown;
      to: unknown;
    }
  | {
      kind: "array";
      label: string;
      added: unknown[];
      removed: unknown[];
    }
  | {
      kind: "length";
      label: string;
      fromLength: number;
      toLength: number;
    };

function isDiffEntry(value: unknown): value is DiffEntry {
  if (!value || typeof value !== "object") return false;
  const v = value as { kind?: unknown };
  return (
    v.kind === "scalar" ||
    v.kind === "array" ||
    v.kind === "length"
  );
}

function diffEntries(metadata: unknown): DiffEntry[] {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    return [];
  }

  const obj = metadata as Record<string, unknown>;
  const out: DiffEntry[] = [];

  // New multi-shape schema (lib/activity/schemas.ts):
  //   metadata = { fields: { [label]: { from, to } | { fromLength, toLength } | { added: [], removed: [] } } }
  const fields = obj.fields;
  if (fields && typeof fields === "object" && !Array.isArray(fields)) {
    for (const [label, value] of Object.entries(
      fields as Record<string, unknown>,
    )) {
      if (isDiffEntry(value)) {
        out.push(value);
        continue;
      }
      if (
        value &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        ("from" in value || "to" in value)
      ) {
        const v = value as { from?: unknown; to?: unknown };
        out.push({ kind: "scalar", label, from: v.from, to: v.to });
      }
    }
    if (out.length > 0) return out;
  }

  // Legacy single-field shape: { from, to, field? }.
  if (
    "from" in obj ||
    "to" in obj ||
    obj.from !== undefined ||
    obj.to !== undefined
  ) {
    const label =
      typeof obj.field === "string" && obj.field.length > 0
        ? obj.field
        : "status";
    return [{ kind: "scalar", label, from: obj.from, to: obj.to }];
  }

  return out;
}

function formatValue(v: unknown): string {
  if (v === null || v === undefined) return "—";
  return formatFieldValue(v);
}

function ScalarChip({ label, from, to }: { label: string; from: unknown; to: unknown }) {
  return (
    <span className="bg-muted text-muted-foreground inline-flex flex-wrap items-center gap-x-1.5 rounded-md px-2 py-0.5 font-mono text-xs break-all whitespace-normal">
      <span className="text-foreground font-semibold">{label}:</span>
      <span className="line-through">{formatValue(from)}</span>
      <span aria-hidden>→</span>
      <span className="text-foreground font-medium">{formatValue(to)}</span>
    </span>
  );
}

function ArrayChip({
  label,
  added,
  removed,
}: {
  label: string;
  added: unknown[];
  removed: unknown[];
}) {
  return (
    <span className="bg-muted text-muted-foreground inline-flex flex-wrap items-center gap-x-1.5 rounded-md px-2 py-0.5 font-mono text-xs break-all whitespace-normal">
      <span className="text-foreground font-semibold">{label}:</span>
      {removed.length > 0 ? (
        <span className="text-destructive line-through">
          −{formatValue(removed)}
        </span>
      ) : null}
      {added.length > 0 ? (
        <span className="text-success">
          +{formatValue(added)}
        </span>
      ) : null}
      {added.length === 0 && removed.length === 0 ? (
        <span>(order-only change)</span>
      ) : null}
    </span>
  );
}

function LengthChip({
  label,
  fromLength,
  toLength,
}: {
  label: string;
  fromLength: number;
  toLength: number;
}) {
  return (
    <span className="bg-muted text-muted-foreground inline-flex flex-wrap items-center gap-x-1.5 rounded-md px-2 py-0.5 font-mono text-xs break-all whitespace-normal">
      <span className="text-foreground font-semibold">{label}:</span>
      <span className="line-through">{fromLength} chars</span>
      <span aria-hidden>→</span>
      <span className="text-foreground font-medium">{toLength} chars</span>
    </span>
  );
}

function DiffChip({ entry }: { entry: DiffEntry }) {
  if (entry.kind === "scalar") {
    return (
      <ScalarChip label={entry.label} from={entry.from} to={entry.to} />
    );
  }
  if (entry.kind === "array") {
    return (
      <ArrayChip
        label={entry.label}
        added={entry.added}
        removed={entry.removed}
      />
    );
  }
  return (
    <LengthChip
      label={entry.label}
      fromLength={entry.fromLength}
      toLength={entry.toLength}
    />
  );
}

export function ActivityBadge({ activity }: { activity: tActivityItem }) {
  const { icon: Icon, label, tone } = ACTIVITY_PRESENTATION[activity.action];

  return (
    <Badge variant="secondary" className={TONE_CLASSES[tone]}>
      <Icon />
      {label}
    </Badge>
  );
}

/** What the entry is about, linked while it still exists. */
export function ActivityEntity({ activity }: { activity: tActivityItem }) {
  const label = activity.entityLabel ?? activity.entityId ?? "Unknown";
  const href = entityHref(activity);

  if (href) {
    return (
      <Link href={href} className="font-medium break-words hover:underline">
        {label}
      </Link>
    );
  }

  return activity.isEntityDeleted ? (
    <span className="font-medium break-words text-muted-foreground">
      <span className="line-through">{label}</span> (deleted)
    </span>
  ) : (
    <span className="font-medium break-words">{label}</span>
  );
}

/** The changed fields. Long lists start collapsed. */
export function ActivityChanges({ activity }: { activity: tActivityItem }) {
  const changes = diffEntries(readMetadata(activity.metadata));
  if (changes.length === 0) return null;

  const visible = changes.slice(0, VISIBLE_DIFFS_COLLAPSED);
  const hidden = changes.slice(VISIBLE_DIFFS_COLLAPSED);

  return (
    <div className="flex flex-wrap gap-2">
      {visible.map((change, index) => (
        <DiffChip key={`${change.label}-${index}`} entry={change} />
      ))}
      {hidden.length > 0 ? (
        <Collapsible>
          <CollapsibleTrigger className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">
            <ChevronDownIcon className="size-3" />
            Show {hidden.length} more
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 flex flex-wrap gap-2">
            {hidden.map((change, index) => (
              <DiffChip key={`${change.label}-${index}`} entry={change} />
            ))}
          </CollapsibleContent>
        </Collapsible>
      ) : null}
    </div>
  );
}

export function ActivityMenu({ activity }: { activity: tActivityItem }) {
  if (!activity.entityId) return null;

  const href = entityHref(activity);
  const history = new URLSearchParams({
    entityType: activity.entityType,
    entityId: activity.entityId,
  });

  return (
    <RowMenu itemName={activity.entityLabel ?? "this entry"}>
      {href ? (
        <DropdownMenuItem render={<Link href={href} />}>
          <ExternalLinkIcon />
          Open
        </DropdownMenuItem>
      ) : null}
      <DropdownMenuItem
        render={<Link href={`/admin/activity?${history.toString()}`} />}
      >
        <HistoryIcon />
        Show its history
      </DropdownMenuItem>
    </RowMenu>
  );
}
