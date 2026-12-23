import type { ReactNode } from "react";

export interface NavItem {
  title: string;
  url: string;
  icon: ReactNode;
}

export interface SidebarNav {
  /** Marks the area beside the logo, for example "Admin". */
  badge?: string;
  main: NavItem[];
  /** Pinned to the bottom of the sidebar. */
  secondary?: NavItem[];
  /** Highlighted button above the main links. */
  primaryAction?: NavItem;
}

export function isNavItemActive(pathname: string, url: string) {
  // Section roots such as /admin would otherwise match every page below them.
  const isSectionRoot = url.split("/").filter(Boolean).length <= 1;
  return pathname === url || (!isSectionRoot && pathname.startsWith(`${url}/`));
}
