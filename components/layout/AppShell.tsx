import type { CSSProperties, ReactNode } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import { SkipLink } from "./SkipLink";
import type { SidebarNav } from "./nav";

interface AppShellProps {
  nav: SidebarNav;
  /** Header text on pages that aren't in the sidebar. */
  title: string;
  /** Shown under the header on every page. */
  banner?: ReactNode;
  children: ReactNode;
}

/** Sidebar, header and scroll area shared by the admin and learner areas. */
export function AppShell({ nav, title, banner, children }: AppShellProps) {
  return (
    <SidebarProvider
      className="h-svh overflow-hidden"
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 52)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as CSSProperties
      }
    >
      <SkipLink />
      <AppSidebar nav={nav} />

      <SidebarInset className="min-h-0 overflow-hidden">
        <AppHeader nav={nav} title={title} />
        {banner}

        <div
          id="content"
          tabIndex={-1}
          className="flex min-h-0 flex-1 flex-col space-y-4 overflow-y-auto p-4 outline-none *:shrink-0 md:space-y-6 lg:py-6"
        >
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
