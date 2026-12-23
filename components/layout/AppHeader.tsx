import { ModeToggle } from "@/components/ModeToggle";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

import { AppHeaderTitle } from "./AppHeaderTitle";
import type { SidebarNav } from "./nav";

interface AppHeaderProps {
  nav: SidebarNav;
  title: string;
}

export function AppHeader({ nav, title }: AppHeaderProps) {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-2" />
        <AppHeaderTitle nav={nav} fallback={title} />
        <div className="ml-auto">
          <ModeToggle />
        </div>
      </div>
    </header>
  );
}
