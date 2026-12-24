"use client";

import { ReactNode, useCallback, useDeferredValue, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { NURSE_NOTIFICATIONS } from "@/lib/mock/dashboardMockData";
import {
  ClipboardCheckIcon,
  PatientsGroupIcon,
  PillIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import {
  DashboardLayout,
  WorkspaceDetailModalState,
} from "@/presentation/components/dashboard/DashboardLayout";
import { buildRoleSidebarNav } from "@/presentation/components/dashboard/sidebarNavigation";
import { ShieldCheckSolidIcon } from "@/presentation/components/icons/MediEdgeIcons";

const NURSE_ROUTE_MAP: Record<string, string> = {
  dashboard: "/dashboard/nurse",
  "ai-chatbot": "/dashboard/ai-chatbot",
  "assigned-patients": "/dashboard/nurse/assigned-patients",
  "nursing-tasks": "/dashboard/nurse/nursing-tasks",
  "medication-schedule": "/dashboard/nurse/medication-schedule",
  "care-updates": "/dashboard/nurse/patient-care-updates",
  profile: "/dashboard/nurse/profile",
};

export const NURSE_SIDEBAR_NAV_ITEMS = buildRoleSidebarNav(
  [
    {
      id: "assigned-patients",
      label: "Assigned Patients",
      icon: <PatientsGroupIcon />,
    },
    {
      id: "nursing-tasks",
      label: "Nursing Tasks",
      icon: <ClipboardCheckIcon />,
    },
    {
      id: "medication-schedule",
      label: "Medication Schedule",
      icon: <PillIcon />,
    },
    {
      id: "care-updates",
      label: "Patient Care Updates",
      icon: <ShieldCheckSolidIcon />,
    },
  ],
  NURSE_ROUTE_MAP
);

export interface NurseShellRenderContext {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  openModal: (modal: WorkspaceDetailModalState) => void;
}

interface NurseWorkspaceShellProps {
  user: AuthenticatedUserProfile;
  heroHeading?: string;
  heroSubtitle?: string;
  heroStatus?: string;
  searchPlaceholder?: string;
  children: (ctx: NurseShellRenderContext) => ReactNode;
}

function resolveNurseActiveNavId(pathname: string): string {
  if (pathname.startsWith("/dashboard/ai-chatbot")) {
    return "ai-chatbot";
  }
  if (pathname.startsWith("/dashboard/nurse/assigned-patients")) {
    return "assigned-patients";
  }
  if (pathname.startsWith("/dashboard/nurse/nursing-tasks")) {
    return "nursing-tasks";
  }
  if (pathname.startsWith("/dashboard/nurse/medication-schedule")) {
    return "medication-schedule";
  }
  if (pathname.startsWith("/dashboard/nurse/patient-care-updates")) {
    return "care-updates";
  }
  if (pathname.startsWith("/dashboard/nurse/profile")) {
    return "profile";
  }
  return "dashboard";
}

export function NurseWorkspaceShell({
  user,
  heroHeading,
  heroSubtitle = "Care. Monitor. Support.",
  heroStatus = "All assigned patients are under care.",
  searchPlaceholder = "Search anything...",
  children,
}: NurseWorkspaceShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [activeModal, setActiveModal] =
    useState<WorkspaceDetailModalState | null>(null);

  const activeNavId = useMemo(
    () => resolveNurseActiveNavId(pathname),
    [pathname]
  );

  const nurseDisplayName = user.fullName.startsWith("Nurse")
    ? user.fullName
    : `Nurse ${user.fullName}`;

  const handleCloseModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const handleSelectNav = useCallback(
    (id: string) => {
      const targetRoute = NURSE_ROUTE_MAP[id];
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
            "Offline nursing care assistant for ward protocols, medication administration checks, and shift handoff summaries.",
          details: [
            "Connected to Local Ollama Runtime (Offline Ready)",
            `Role Scope: ${nurseDisplayName} (${user.departmentName})`,
            "Zero external patient data transmission",
          ],
        });
      }
    },
    [nurseDisplayName, pathname, router, user.departmentName]
  );

  return (
    <DashboardLayout
      user={user}
      navItems={NURSE_SIDEBAR_NAV_ITEMS}
      activeNavId={activeNavId}
      onSelectNav={handleSelectNav}
      searchPlaceholder={searchPlaceholder}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={NURSE_NOTIFICATIONS}
      heroHeading={heroHeading ?? `Welcome Back, ${nurseDisplayName}!`}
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
