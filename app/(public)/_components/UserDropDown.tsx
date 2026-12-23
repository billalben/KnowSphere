"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { LandPlotIcon, LayoutDashboardIcon, LogOutIcon, ShieldIcon } from "lucide-react";
import Link from "next/link";

import { canViewAdmin } from "@/lib/demo/roles";

interface UserDropDownProps {
  name?: string;
  email?: string;
  imageUrl?: string | null;
  role?: string | null;
  onLogout: () => void;
}

export function UserDropDown({
  name,
  email,
  imageUrl,
  role,
  onLogout,
}: UserDropDownProps) {
  const isAdmin = canViewAdmin(role);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        nativeButton
        aria-label="Account menu"
        className="flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:size-9"
      >
        <Avatar>
          <AvatarImage src={imageUrl || ""} alt="" />
          <AvatarFallback>
            {name ? name.charAt(0).toUpperCase() : "U"}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56" align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col min-w-0">
            <span className="text-foreground truncate text-sm font-medium">
              {name}
            </span>
            <span className="text-muted-foreground truncate text-xs">
              {email}
            </span>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            render={
              <Link href="/dashboard" className="flex items-center gap-2">
                <LayoutDashboardIcon size={16} />
                Dashboard
              </Link>
            }
          />

          {isAdmin && (
            <>
              <DropdownMenuItem
                render={
                  <Link href="/admin" className="flex items-center gap-2">
                    <ShieldIcon size={16} />
                    Admin
                  </Link>
                }
              />
              <DropdownMenuItem
                render={
                  <Link
                    href="/admin/courses"
                    className="flex items-center gap-2"
                  >
                    <LandPlotIcon size={16} />
                    Courses
                  </Link>
                }
              />
            </>
          )}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={onLogout} title="Logout">
          <LogOutIcon size={16} />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
