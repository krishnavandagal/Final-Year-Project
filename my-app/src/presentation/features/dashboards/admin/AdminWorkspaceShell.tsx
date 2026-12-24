"use client";

import { ReactNode, useCallback, useDeferredValue, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { ADMIN_NOTIFICATIONS } from "@/lib/mock/dashboardMockData";
import {
  BuildingDeptIcon,
  ChartBarsIcon,
  CopilotSparkIcon,
  DocumentRecordsIcon,
  PatientsGroupIcon,
  SettingsGearIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import {
  DashboardLayout,
  WorkspaceDetailModalState,
} from "@/presentation/components/dashboard/DashboardLayout";
import { buildRoleSidebarNav } from "@/presentation/components/dashboard/sidebarNavigation";

const ADMIN_ROUTE_MAP: Record<string, string> = {
  dashboard: "/dashboard/admin",
  "ai-chatbot": "/dashboard/ai-chatbot",
  "patient-records": "/dashboard/admin/patient-records",
  departments: "/dashboard/admin/departments",
  "staff-management": "/dashboard/admin/staff-management",
  settings: "/dashboard/admin/system-settings",
  profile: "/dashboard/admin/profile",
};

export const ADMIN_SIDEBAR_NAV_ITEMS = buildRoleSidebarNav(
  [
    { id: "ai-copilot", label: "AI Copilot", icon: <CopilotSparkIcon /> },
    { id: "patient-records", label: "Patient Records", icon: <DocumentRecordsIcon /> },
    { id: "departments", label: "Departments", icon: <BuildingDeptIcon /> },
    { id: "staff-management", label: "Staff Management", icon: <PatientsGroupIcon /> },
    { id: "reports", label: "Reports & Analytics", icon: <ChartBarsIcon /> },
    { id: "settings", label: "System Settings", icon: <SettingsGearIcon /> },
  ],
  ADMIN_ROUTE_MAP
);

export interface WorkspaceShellRenderContext {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  openModal: (modal: WorkspaceDetailModalState) => void;
}

interface AdminWorkspaceShellProps {
  user: AuthenticatedUserProfile;
  heroHeading?: string;
  heroSubtitle?: string;
  heroStatus?: string;
  searchPlaceholder?: string;
  children: (ctx: WorkspaceShellRenderContext) => ReactNode;
}

function resolveAdminActiveNavId(pathname: string): string {
  if (pathname.startsWith("/dashboard/ai-chatbot")) {
    return "ai-chatbot";
  }
  if (pathname.startsWith("/dashboard/admin/patient-records")) {
    return "patient-records";
  }
  if (pathname.startsWith("/dashboard/admin/departments")) {
    return "departments";
  }
  if (pathname.startsWith("/dashboard/admin/staff-management")) {
    return "staff-management";
  }
  if (pathname.startsWith("/dashboard/admin/system-settings")) {
    return "settings";
  }
  if (pathname.startsWith("/dashboard/admin/profile")) {
    return "profile";
  }
  return "dashboard";
}

export function AdminWorkspaceShell({
  user,
  heroHeading,
  heroSubtitle = "Manage your hospital operations with intelligent insights.",
  heroStatus = "System is running smoothly!",
  searchPlaceholder = "Search anything...",
  children,
}: AdminWorkspaceShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [activeModal, setActiveModal] =
    useState<WorkspaceDetailModalState | null>(null);

  const activeNavId = useMemo(
    () => resolveAdminActiveNavId(pathname),
    [pathname]
  );

  const handleCloseModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const handleSelectNav = useCallback(
    (id: string) => {
      const targetRoute = ADMIN_ROUTE_MAP[id];
      if (targetRoute) {
        if (pathname !== targetRoute) {
          router.push(targetRoute);
        }
        return;
      }

      if (id === "ai-chatbot") {
        setActiveModal({
          title: "MediEdge AI Chatbot",
          description:
            "Ask hospital operational questions, inspect shift summaries, or draft administrative notices using local offline inference.",
          details: [
            "Connected to Local Ollama Runtime (Offline Ready)",
            "Role Scope: Administrator Full Operational Context",
            "Zero external patient data transmission",
          ],
        });
        return;
      }

      if (id === "ai-copilot") {
        setActiveModal({
          title: "MediEdge AI Copilot",
          description:
            "Real-time operational intelligence across bed occupancy, department load, and emergency response readiness.",
          details: [
            "Bed Utilization: 45 occupied / 180 available (25% active)",
            "High-load Department: Emergency & Trauma (12 active cases)",
            "Recommended Action: Keep 2 surge beds on standby in Ward B",
          ],
        });
        return;
      }

      if (id === "reports") {
        setActiveModal({
          title: "Reports & Analytics",
          description:
            "Daily administrative reporting across patient admissions, department utilization, and staffing coverage.",
          details: [
            "Daily Admissions: 38 patients registered today",
            "Average OPD Wait Time: 14 minutes",
            "Staff Shift Compliance: 98.4% active coverage",
          ],
        });
      }
    },
    [pathname, router]
  );

  return (
    <DashboardLayout
      user={user}
      navItems={ADMIN_SIDEBAR_NAV_ITEMS}
      activeNavId={activeNavId}
      onSelectNav={handleSelectNav}
      searchPlaceholder={searchPlaceholder}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={ADMIN_NOTIFICATIONS}
      heroHeading={heroHeading ?? `Welcome Back, ${user.fullName.split(" ")[0] || "Admin"}!`}
      heroSubtitle={heroSubtitle}
      heroStatus={heroStatus}
      activeModal={activeModal}
      onCloseModal={handleCloseModal}
    >
      {children({
        searchQuery: deferredSearchQuery,
        setSearchQuery,
        openModal: setActiveModal,
      })}
    </DashboardLayout>
  );
}
