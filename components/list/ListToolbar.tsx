"use client";

import { useMemo, useTransition } from "react";
import { Loader2Icon, SearchIcon, XIcon } from "lucide-react";
import { debounce, parseAsInteger, parseAsString, useQueryStates } from "nuqs";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ListArea, ListView } from "@/lib/list-preferences";

import { ViewSwitch } from "./ViewSwitch";

export interface ListFilter {
  /** URL parameter. */
  name: string;
  label: string;
  /** Shown when nothing is picked. */
  allLabel: string;
  options: { value: string; label: string }[];
}

interface ListToolbarProps {
  /** Leave out for lists without a search. */
  searchLabel?: string;
  filters?: ListFilter[];
  /** Another URL parameter that a new choice should clear. */
  dependentParam?: string;
  /** Which saved view to switch, and what it is now. */
  area: ListArea;
  view: ListView;
}

const ALL = "all";
const textParam = parseAsString.withDefault("");

/** Search, filters and the view switch. Search and filters live in the URL. */
export function ListToolbar({
  searchLabel,
  filters = [],
  dependentParam,
  area,
  view,
}: ListToolbarProps) {
  const [isLoading, startTransition] = useTransition();
  const filterNames = filters.map((filter) => filter.name).join(",");
  const textParams = useMemo(
    () =>
      Object.fromEntries(
        ["q", ...filterNames.split(",")]
          .filter(Boolean)
          .map((name) => [name, textParam]),
      ),
    [filterNames],
  );
  const options = { shallow: false, startTransition } as const;
  const [values, setValues] = useQueryStates(textParams, options);
  // A new search starts on its first page.
  const resetParams = useMemo(
    () => ({
      page: parseAsInteger,
      ...(dependentParam ? { [dependentParam]: parseAsString } : {}),
    }),
    [dependentParam],
  );
  const [, setResetParams] = useQueryStates(resetParams, options);

  const query = values.q ?? "";
  const hasFilters = Object.values(values).some(Boolean);

  function change(name: string, value: string) {
    setValues(
      { [name]: value || null },
      name === "q" && value ? { limitUrlUpdates: debounce(300) } : undefined,
    );
    setResetParams(
      null,
      name === "q" && value ? { limitUrlUpdates: debounce(300) } : undefined,
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2" aria-busy={isLoading}>
      {searchLabel ? (
        <div className="relative w-full sm:w-72">
          {isLoading ? (
            <Loader2Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 animate-spin text-primary" />
          ) : (
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          )}
          <Input
            type="search"
            value={query}
            onChange={(event) => change("q", event.target.value)}
            placeholder={searchLabel}
            aria-label={searchLabel}
            className="pl-9"
          />
        </div>
      ) : null}

      {filters.map((filter) => (
        <Select
          key={filter.name}
          value={values[filter.name] || ALL}
          onValueChange={(value) =>
            change(filter.name, value === ALL ? "" : String(value ?? ""))
          }
        >
          <SelectTrigger
            className="min-w-28 flex-1 sm:w-40 sm:flex-none"
            aria-label={filter.label}
          >
            <SelectValue>
              {(value) =>
                filter.options.find((option) => option.value === value)
                  ?.label ?? filter.allLabel
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{filter.allLabel}</SelectItem>
            {filter.options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}

      {hasFilters ? (
        <Button
          variant="ghost"
          onClick={() => {
            setValues(null);
            setResetParams(null);
          }}
        >
          <XIcon />
          Clear
        </Button>
      ) : null}

      <ViewSwitch area={area} view={view} className="ml-auto" />
    </div>
  );
}
