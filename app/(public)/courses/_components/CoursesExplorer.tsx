"use client";

import { useTransition } from "react";
import { useQueryStates, debounce } from "nuqs";

import type { tCourse } from "@/app/data/course/get-all-courses";
import type { tCourseCategory } from "@/app/data/course/get-course-categories";
import { CourseCard } from "./CourseCard";
import { CoursesTable } from "./CoursesTable";
import {
  LEVEL_OPTIONS,
  SORT_OPTIONS,
  type LevelFilter,
  type SortKey,
} from "../_lib/courses-filters";
import { coursesSearchParams } from "../_lib/courses-search-params";
import { EmptyState } from "@/components/general/EmptyState";
import { ListPagination } from "@/components/list/ListPagination";
import { ViewSwitch } from "@/components/list/ViewSwitch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ListView } from "@/lib/list-preferences";
import type { Page } from "@/lib/pagination";
import { cn } from "@/lib/utils";
import {
  BookOpenIcon,
  Loader2Icon,
  SearchIcon,
  XIcon,
} from "lucide-react";

interface CoursesExplorerProps {
  catalog: Page<tCourse>;
  categories: tCourseCategory[];
  view: ListView;
}

/** Select items can't have an empty value, so "no category" needs its own. */
const ALL_TOPICS = "all";

function findLabel<T extends string>(
  options: { value: T; label: string }[],
  value: string,
): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

export function CoursesExplorer({
  catalog,
  categories,
  view,
}: CoursesExplorerProps) {
  const [isLoading, startTransition] = useTransition();
  const [{ q, category, level, sort }, setParams] = useQueryStates(
    coursesSearchParams,
    {
      history: "replace",
      shallow: false,
      startTransition,
    },
  );

  const hasFilters = q !== "" || category !== "" || level !== "All";
  const topicOptions = [
    { value: ALL_TOPICS, label: "All topics" },
    ...categories.map(({ slug, name }) => ({ value: slug, label: name })),
  ];

  function handleQueryChange(value: string) {
    setParams({ q: value, page: null }, { limitUrlUpdates: debounce(300) });
  }

  function handleCategoryChange(value: string | null) {
    setParams({ category: value === ALL_TOPICS ? null : value, page: null });
  }

  function handleLevelChange(value: string | null) {
    if (value === "All" || value === null) {
      setParams({ level: null, page: null });
    } else {
      setParams({ level: value as LevelFilter, page: null });
    }
  }

  function handleSortChange(value: string | null) {
    if (value === null) {
      setParams({ sort: null, page: null });
    } else {
      setParams({ sort: value as SortKey, page: null });
    }
  }

  function resetFilters() {
    setParams({ q: null, category: null, level: null, page: null });
  }

  function renderClearFiltersAction() {
    if (!hasFilters) return null;
    return (
      <Button variant="outline" onClick={resetFilters}>
        Clear filters
      </Button>
    );
  }

  function renderResults() {
    if (catalog.items.length === 0) {
      return (
        <EmptyState
          icon={SearchIcon}
          title="No courses match your filters"
          description="Try another topic or level, or a shorter search."
          action={renderClearFiltersAction()}
        />
      );
    }

    if (view === "table") return <CoursesTable courses={catalog.items} />;

    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.items.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    );
  }

  if (catalog.total === 0 && !hasFilters) {
    return (
      <EmptyState
        icon={BookOpenIcon}
        title="No courses published yet"
        description="We're working on new courses. Check back soon to start learning."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          {isLoading ? (
            <Loader2Icon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 animate-spin text-primary" />
          ) : (
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          )}
          <Input
            value={q}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search courses by title or description..."
            className="pl-9"
            aria-label="Search courses"
          />
          {q && (
            <button
              type="button"
              onClick={() => handleQueryChange("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <XIcon className="size-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={category || ALL_TOPICS}
            onValueChange={handleCategoryChange}
          >
            <SelectTrigger
              className="min-w-0 flex-[1_1_40%] sm:w-48 sm:flex-none"
              aria-label="Filter by topic"
            >
              <SelectValue>
                {(value) =>
                  topicOptions.find((option) => option.value === value)
                    ?.label ?? "Unknown topic"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {topicOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={level} onValueChange={handleLevelChange}>
            <SelectTrigger
              className="min-w-0 flex-[1_1_40%] sm:w-36 sm:flex-none"
              aria-label="Filter by level"
            >
              <SelectValue>
                {(value) => findLabel(LEVEL_OPTIONS, value)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {LEVEL_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sort} onValueChange={handleSortChange}>
            <SelectTrigger
              className="min-w-0 flex-[1_1_40%] sm:w-52 sm:flex-none"
              aria-label="Sort courses"
            >
              <SelectValue>
                {(value) => findLabel(SORT_OPTIONS, value)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilters ? (
            <Button variant="ghost" onClick={resetFilters}>
              <XIcon />
              Clear
            </Button>
          ) : null}

          <ViewSwitch area="learner" view={view} className="ml-auto" />
        </div>
      </div>

      <h2 className="sr-only">Results</h2>
      <p role="status" className="sr-only">
        {catalog.total === 0 ? "No courses found" : null}
      </p>

      <div
        aria-busy={isLoading}
        className={cn(
          "transition-opacity duration-200",
          isLoading && "pointer-events-none opacity-50",
        )}
      >
        {renderResults()}
      </div>

      <ListPagination
        page={catalog.page}
        pageSize={catalog.pageSize}
        total={catalog.total}
        noun={["course", "courses"]}
      />
    </div>
  );
}
