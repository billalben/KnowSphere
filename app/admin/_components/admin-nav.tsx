import {
  ArrowLeftIcon,
  BookCheckIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  MessageCircleIcon,
  PlusCircleIcon,
  SettingsIcon,
  StarIcon,
  TagIcon,
  UsersIcon,
} from "lucide-react";

import type { SidebarNav } from "@/components/layout/nav";

export const adminNav: SidebarNav = {
  badge: "Admin",
  primaryAction: {
    title: "Quick Create",
    url: "/admin/courses/new",
    icon: <PlusCircleIcon />,
  },
  main: [
    { title: "Dashboard", url: "/admin", icon: <LayoutDashboardIcon /> },
    { title: "Courses", url: "/admin/courses", icon: <BookCheckIcon /> },
    { title: "Users", url: "/admin/users", icon: <UsersIcon /> },
    { title: "Categories", url: "/admin/categories", icon: <TagIcon /> },
    { title: "Reviews", url: "/admin/reviews", icon: <StarIcon /> },
    { title: "Activity", url: "/admin/activity", icon: <HistoryIcon /> },
    {
      title: "Messages",
      url: "/admin/contact-messages",
      icon: <MessageCircleIcon />,
    },
  ],
  secondary: [
    { title: "Settings", url: "/admin/settings", icon: <SettingsIcon /> },
    { title: "Back to site", url: "/", icon: <ArrowLeftIcon /> },
  ],
};
