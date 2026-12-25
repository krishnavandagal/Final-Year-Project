import {
  ChatBotIcon,
  HomeGridIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { SidebarNavItem } from "@/presentation/components/dashboard/DashboardSidebar";
import { UserOutlineIcon } from "@/presentation/components/icons/MediEdgeIcons";

/**
 * Shared top-level navigation items present at the top of every role sidebar.
 */
export const COMMON_TOP_NAV_ITEMS: SidebarNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: <HomeGridIcon />, placement: "main" },
  { id: "ai-chatbot", label: "AI Chatbot", icon: <ChatBotIcon />, placement: "main" },
];

/**
 * Shared bottom navigation items anchored above Logout in every role sidebar.
 */
export const COMMON_BOTTOM_NAV_ITEMS: SidebarNavItem[] = [
  { id: "profile", label: "Profile", icon: <UserOutlineIcon />, placement: "footer" },
];

/**
 * Builds the unified MediEdge AI sidebar navigation list:
 * [Dashboard, AI Chatbot, ...roleItems, Profile] (+ Logout rendered by DashboardSidebar).
 */
export function buildRoleSidebarNav(
  roleItems: SidebarNavItem[],
  routeMap?: Record<string, string>
): SidebarNavItem[] {
  return [...COMMON_TOP_NAV_ITEMS, ...roleItems, ...COMMON_BOTTOM_NAV_ITEMS].map(
    (item) => ({
      ...item,
      href: item.href ?? routeMap?.[item.id],
    })
  );
}
