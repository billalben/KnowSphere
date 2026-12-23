import {
  AwardIcon,
  BookmarkIcon,
  GraduationCapIcon,
  MessageCircleQuestionMarkIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react";

import type { SidebarNav } from "@/components/layout/AppSidebar";

export const dashboardNav: SidebarNav = {
  brand: "KnowSphere",
  homeUrl: "/dashboard",
  main: [
    { title: "Dashboard", url: "/dashboard", icon: <GraduationCapIcon /> },
    {
      title: "Certificates",
      url: "/dashboard/certificates",
      icon: <AwardIcon />,
    },
    { title: "Wishlist", url: "/dashboard/wishlist", icon: <BookmarkIcon /> },
    { title: "Profile", url: "/dashboard/profile", icon: <UserIcon /> },
  ],
  secondary: [
    { title: "Settings", url: "/dashboard/settings", icon: <SettingsIcon /> },
    {
      title: "Get Help",
      url: "/contact",
      icon: <MessageCircleQuestionMarkIcon />,
    },
  ],
};
