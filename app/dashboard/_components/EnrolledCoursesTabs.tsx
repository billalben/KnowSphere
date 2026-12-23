"use client";

import { useTransition, type ReactNode } from "react";
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from "nuqs";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

import { COURSE_TABS, type CourseTab } from "../_lib/course-tabs";

const params = {
  tab: parseAsStringLiteral(COURSE_TABS),
  page: parseAsInteger,
};

interface EnrolledCoursesTabsProps {
  tab: CourseTab;
  inProgressCount: number;
  completedCount: number;
  /** Sits at the right end of the tab row. */
  actions?: ReactNode;
  /** The list of the current tab. */
  children: ReactNode;
}

/** The tab lives in the URL, so the page links can keep it. */
export function EnrolledCoursesTabs({
  tab,
  inProgressCount,
  completedCount,
  actions,
  children,
}: EnrolledCoursesTabsProps) {
  const [isLoading, startTransition] = useTransition();
  const [{ tab: chosen }, setParams] = useQueryStates(params, {
    shallow: false,
    startTransition,
  });
  const current = chosen ?? tab;

  return (
    <Tabs
      value={current}
      onValueChange={(next) =>
        setParams({ tab: next as CourseTab, page: null })
      }
      className="gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList className="h-10!" aria-label="Your courses">
          <TabsTrigger value="in-progress" className="px-3">
            In progress ({inProgressCount})
          </TabsTrigger>
          <TabsTrigger value="completed" className="px-3">
            Completed ({completedCount})
          </TabsTrigger>
        </TabsList>
        {actions}
      </div>
      <TabsContent
        value={current}
        aria-busy={isLoading}
        className={cn("transition-opacity", isLoading && "opacity-50")}
      >
        {children}
      </TabsContent>
    </Tabs>
  );
}
