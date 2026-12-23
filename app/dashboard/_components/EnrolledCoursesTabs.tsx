"use client";

import type { ReactNode } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface EnrolledCoursesTabsProps {
  inProgress: ReactNode;
  completed: ReactNode;
  inProgressCount: number;
  completedCount: number;
}

export function EnrolledCoursesTabs({
  inProgress,
  completed,
  inProgressCount,
  completedCount,
}: EnrolledCoursesTabsProps) {
  return (
    <Tabs
      defaultValue={inProgressCount > 0 ? "in-progress" : "completed"}
      className="gap-4"
    >
      <TabsList className="h-10!" aria-label="Your courses">
        <TabsTrigger value="in-progress" className="px-3">
          In progress ({inProgressCount})
        </TabsTrigger>
        <TabsTrigger value="completed" className="px-3">
          Completed ({completedCount})
        </TabsTrigger>
      </TabsList>
      <TabsContent value="in-progress">{inProgress}</TabsContent>
      <TabsContent value="completed">{completed}</TabsContent>
    </Tabs>
  );
}
