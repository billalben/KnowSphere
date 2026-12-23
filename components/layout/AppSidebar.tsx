"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { LayersIcon } from "lucide-react";

import { NavUser } from "@/components/layout/NavUser";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export interface NavItem {
  title: string;
  url: string;
  icon: ReactNode;
}

export interface SidebarNav {
  brand: string;
  homeUrl: string;
  main: NavItem[];
  /** Pinned to the bottom of the sidebar. */
  secondary?: NavItem[];
  /** Highlighted button above the main links. */
  primaryAction?: NavItem;
}

function isNavItemActive(pathname: string, url: string) {
  // Section roots such as /admin would otherwise match every page below them.
  const isSectionRoot = url.split("/").filter(Boolean).length <= 1;
  return pathname === url || (!isSectionRoot && pathname.startsWith(`${url}/`));
}

export function AppSidebar({ nav }: { nav: SidebarNav }) {
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href={nav.homeUrl} />}
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <LayersIcon className="size-5!" />
              <span className="text-base font-semibold">{nav.brand}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavGroup items={nav.main} primaryAction={nav.primaryAction} />
        {nav.secondary ? (
          <NavGroup items={nav.secondary} className="mt-auto" />
        ) : null}
      </SidebarContent>

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}

interface NavGroupProps extends ComponentPropsWithoutRef<typeof SidebarGroup> {
  items: NavItem[];
  primaryAction?: NavItem;
}

function NavGroup({ items, primaryAction, ...props }: NavGroupProps) {
  const pathname = usePathname();

  return (
    <SidebarGroup {...props}>
      <SidebarGroupContent className="flex flex-col gap-2">
        {primaryAction ? (
          <SidebarMenu>
            <SidebarMenuItem className="mb-2 flex items-center gap-2">
              <SidebarMenuButton
                tooltip={primaryAction.title}
                render={<Link href={primaryAction.url} />}
                className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground min-w-8 duration-200 ease-linear"
              >
                {primaryAction.icon}
                <span>{primaryAction.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        ) : null}
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton
                title={item.title}
                isActive={isNavItemActive(pathname, item.url)}
                render={<Link href={item.url} />}
              >
                {item.icon}
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
