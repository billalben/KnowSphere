"use client";

import type { ReactNode } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface LessonTab {
  value: string;
  label: string;
  count?: number;
  content: ReactNode;
}

/** Panels stay mounted, so a half-done quiz or comment survives switching. */
export function LessonTabs({ tabs }: { tabs: LessonTab[] }) {
  return (
    <Tabs defaultValue={tabs[0]?.value} className="gap-6">
      <div className="border-b">
        <TabsList
          variant="line"
          className="h-11! gap-4 p-0"
          aria-label="Lesson content"
        >
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="flex-none px-1 after:bottom-0! after:bg-primary"
            >
              {tab.label}
              {tab.count ? (
                <span className="text-xs text-muted-foreground tabular-nums">
                  {tab.count}
                </span>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} keepMounted>
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
