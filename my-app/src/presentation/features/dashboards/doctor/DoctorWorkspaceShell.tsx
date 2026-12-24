"use client";

import { ReactNode, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { DOCTOR_NOTIFICATIONS } from "@/lib/mock/dashboardMockData";
import {
  CalendarIcon,
  CopilotSparkIcon,
  PatientsGroupIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import {
  DashboardLayout,
  WorkspaceDetailModalState,
} from "@/presentation/components/dashboard/DashboardLayout";
import { buildRoleSidebarNav } from "@/presentation/components/dashboard/sidebarNavigation";

export const DOCTOR_SIDEBAR_NAV_ITEMS = buildRoleSidebarNav([
  { id: "ai-copilot", label: "AI Copilot (Read Only)", icon: <CopilotSparkIcon /> },
  { id: "my-patients", label: "My Patients", icon: <PatientsGroupIcon /> },
  { id: "appointments", label: "Appointments", icon: <CalendarIcon /> },
]);

const DOCTOR_ROUTE_MAP: Record<string, string> = {
  dashboard: "/dashboard/doctor",
  "my-patients": "/dashboard/doctor/my-patients",
  appointments: "/dashboard/doctor/appointments",
  profile: "/dashboard/doctor/profile",
};

export interface DoctorShellRenderContext {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  openModal: (modal: WorkspaceDetailModalState) => void;
}

interface DoctorWorkspaceShellProps {
  user: AuthenticatedUserProfile;
  heroHeading?: string;
  heroSubtitle?: string;
  heroStatus?: string;
  searchPlaceholder?: string;
  children: (ctx: DoctorShellRenderContext) => ReactNode;
}

function resolveDoctorActiveNavId(pathname: string): string {
  if (pathname.startsWith("/dashboard/doctor/my-patients")) {
    return "my-patients";
  }
  if (pathname.startsWith("/dashboard/doctor/appointments")) {
    return "appointments";
  }
  if (pathname.startsWith("/dashboard/doctor/profile")) {
    return "profile";
  }
  return "dashboard";
}

export function DoctorWorkspaceShell({
  user,
  heroHeading,
  heroSubtitle = "Smarter healthcare. Better patient care.",
  heroStatus = "You're all set for today's consultations.",
  searchPlaceholder = "Search anything...",
  children,
}: DoctorWorkspaceShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModal, setActiveModal] =
    useState<WorkspaceDetailModalState | null>(null);

  const activeNavId = useMemo(
    () => resolveDoctorActiveNavId(pathname),
    [pathname]
  );

  const doctorDisplayName = user.fullName.startsWith("Dr.")
    ? user.fullName
    : `Dr. ${user.fullName}`;

  const handleSelectNav = (id: string) => {
    const targetRoute = DOCTOR_ROUTE_MAP[id];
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
          "Query clinical guidelines, medication interaction references, and shift handoff summaries offline.",
        details: [
          "Connected to Local Ollama Runtime (Offline Ready)",
          "Role Scope: Attending Physician Clinical Support",
          "All patient context stays on local hospital network",
        ],
      });
      return;
    }

    if (id === "ai-copilot") {
      setActiveModal({
        title: "AI Copilot (Read Only)",
        description:
          "Read-only AI synthesis of assigned patient vitals trends, pending lab reviews, and consultation priorities.",
        details: [
          "Priority Review: Michael Chen (PAT-2405) — Telemetry rate recovery",
          "Monitoring: Aarav Kulkarni (PAT-2401) — Post-stabilization ECG",
          "Today's Schedule: 3 consultations queued",
        ],
      });
    }
  };

  return (
    <DashboardLayout
      user={user}
      navItems={DOCTOR_SIDEBAR_NAV_ITEMS}
      activeNavId={activeNavId}
      onSelectNav={handleSelectNav}
      searchPlaceholder={searchPlaceholder}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={DOCTOR_NOTIFICATIONS}
      heroHeading={heroHeading ?? `Welcome Back, ${doctorDisplayName}!`}
      heroSubtitle={heroSubtitle}
      heroStatus={heroStatus}
      activeModal={activeModal}
      onCloseModal={() => setActiveModal(null)}
    >
      {children({
        searchQuery,
        setSearchQuery,
        openModal: setActiveModal,
      })}
    </DashboardLayout>
  );
}
