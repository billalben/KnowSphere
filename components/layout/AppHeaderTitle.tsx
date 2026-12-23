"use client";

import { usePathname } from "next/navigation";

import { isNavItemActive, type SidebarNav } from "./nav";

interface AppHeaderTitleProps {
  nav: SidebarNav;
  /** Shown on pages that aren't in the sidebar. */
  fallback: string;
}

export function AppHeaderTitle({ nav, fallback }: AppHeaderTitleProps) {
  const pathname = usePathname();
  const current = [...nav.main, ...(nav.secondary ?? [])].find((item) =>
    isNavItemActive(pathname, item.url),
  );

  return (
    <p className="text-base font-medium">{current?.title ?? fallback}</p>
  );
}
