"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentPropsWithoutRef } from "react";

import { NavUser } from "@/components/layout/NavUser";
import {
  isNavItemActive,
  type NavItem,
  type SidebarNav,
} from "@/components/layout/nav";
import { Badge } from "@/components/ui/badge";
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

export function AppSidebar({ nav }: { nav: SidebarNav }) {
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              title="Go to the home page"
              render={<Link href="/" />}
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <Image
                src="/logo.png"
                alt=""
                width={20}
                height={20}
                className="shrink-0"
              />
              <span className="text-base font-semibold">KnowSphere</span>
              {nav.badge ? (
                <Badge variant="secondary" className="ml-auto">
                  {nav.badge}
                </Badge>
              ) : null}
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
