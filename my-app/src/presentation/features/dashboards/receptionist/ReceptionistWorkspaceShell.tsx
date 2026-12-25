"use client";

import { ReactNode, useCallback, useDeferredValue, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { RECEPTION_NOTIFICATIONS } from "@/lib/mock/dashboardMockData";
import {
  CalendarIcon,
  CheckSolidCircleIcon,
  PatientsGroupIcon,
  UserPlusIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import {
  DashboardLayout,
  WorkspaceDetailModalState,
} from "@/presentation/components/dashboard/DashboardLayout";
import { buildRoleSidebarNav } from "@/presentation/components/dashboard/sidebarNavigation";

const RECEPTIONIST_ROUTE_MAP: Record<string, string> = {
  dashboard: "/dashboard/receptionist",
  "ai-chatbot": "/dashboard/ai-chatbot",
  "patient-registration": "/dashboard/receptionist/patient-registration",
  "appointment-scheduling": "/dashboard/receptionist/appointment-scheduling",
  "patient-checkin": "/dashboard/receptionist/patient-check-in",
  "appointment-queue": "/dashboard/receptionist/appointment-queue",
  profile: "/dashboard/receptionist/profile",
};

export const RECEPTIONIST_SIDEBAR_NAV_ITEMS = buildRoleSidebarNav(
  [
    {
      id: "patient-registration",
      label: "Patient Registration",
      icon: <UserPlusIcon />,
    },
    {
      id: "appointment-scheduling",
      label: "Appointment Scheduling",
      icon: <CalendarIcon />,
    },
    {
      id: "patient-checkin",
      label: "Patient Check-in",
      icon: <CheckSolidCircleIcon />,
    },
    {
      id: "appointment-queue",
      label: "Appointment Queue",
      icon: <PatientsGroupIcon />,
    },
  ],
  RECEPTIONIST_ROUTE_MAP
);

export interface ReceptionistShellRenderContext {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  openModal: (modal: WorkspaceDetailModalState) => void;
}

interface ReceptionistWorkspaceShellProps {
  user: AuthenticatedUserProfile;
  heroHeading?: string;
  heroSubtitle?: string;
  heroStatus?: string;
  searchPlaceholder?: string;
  children: (ctx: ReceptionistShellRenderContext) => ReactNode;
}

function resolveReceptionistActiveNavId(pathname: string): string {
  if (pathname.startsWith("/dashboard/ai-chatbot")) {
    return "ai-chatbot";
  }
  if (pathname.startsWith("/dashboard/receptionist/patient-registration")) {
    return "patient-registration";
  }
  if (pathname.startsWith("/dashboard/receptionist/appointment-scheduling")) {
    return "appointment-scheduling";
  }
  if (pathname.startsWith("/dashboard/receptionist/patient-check-in")) {
    return "patient-checkin";
  }
  if (pathname.startsWith("/dashboard/receptionist/appointment-queue")) {
    return "appointment-queue";
  }
  if (pathname.startsWith("/dashboard/receptionist/profile")) {
    return "profile";
  }
  return "dashboard";
}

export function ReceptionistWorkspaceShell({
  user,
  heroHeading,
  heroSubtitle = "Organize. Assist. Welcome.",
  heroStatus = "Front Desk & Emergency Dispatch Ready",
  searchPlaceholder = "Search anything...",
  children,
}: ReceptionistWorkspaceShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [activeModal, setActiveModal] =
    useState<WorkspaceDetailModalState | null>(null);

  const activeNavId = useMemo(
    () => resolveReceptionistActiveNavId(pathname),
    [pathname]
  );

  const handleCloseModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const handleSelectNav = useCallback(
    (id: string) => {
      const targetRoute = RECEPTIONIST_ROUTE_MAP[id];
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
            "Local EdgeLLM Front-Desk Assistant for appointment slot guidance, OPD desk SOPs, and patient intake checklists.",
          details: [
            "Connected to Local Ollama Runtime (Offline Ready)",
            `Role Scope: ${user.fullName} (${user.departmentName})`,
            "Zero external patient data transmission",
          ],
        });
      }
    },
    [pathname, router, user.departmentName, user.fullName]
  );

  return (
    <DashboardLayout
      user={user}
      navItems={RECEPTIONIST_SIDEBAR_NAV_ITEMS}
      activeNavId={activeNavId}
      onSelectNav={handleSelectNav}
      searchPlaceholder={searchPlaceholder}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={RECEPTION_NOTIFICATIONS}
      heroHeading={
        heroHeading ?? `Welcome Back, ${user.fullName.split(" ")[0] || "Reception"}!`
      }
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
