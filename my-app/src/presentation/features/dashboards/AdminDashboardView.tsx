"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  InitialEmergencyOverview,
  useEmergencyFleet,
} from "@/hooks/useEmergencyFleet";
import {
  ADMIN_NOTIFICATIONS,
  ADMIN_OVERVIEW_STATS,
  ADMIN_RECENT_ACTIVITIES,
} from "@/lib/mock/dashboardMockData";
import { ActiveEmergencyRequestsSection } from "@/presentation/components/dashboard/ActiveEmergencyRequestsSection";
import { AmbulanceStatusSection } from "@/presentation/components/dashboard/AmbulanceStatusSection";
import { DashboardFeatureCard } from "@/presentation/components/dashboard/DashboardFeatureCard";
import {
  BedIcon,
  BellIcon,
  BuildingDeptIcon,
  CalendarIcon,
  ChartBarsIcon,
  ChatBotIcon,
  CopilotSparkIcon,
  DocumentRecordsIcon,
  PatientsGroupIcon,
  SettingsGearIcon,
  SirenAlertIcon,
  StethoscopeIcon,
  UserPlusIcon,
  WarningTriangleIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import {
  DashboardLayout,
  WorkspaceDetailModalState,
} from "@/presentation/components/dashboard/DashboardLayout";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { buildRoleSidebarNav } from "@/presentation/components/dashboard/sidebarNavigation";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import styles from "@/presentation/styles/dashboard.module.css";

interface AdminDashboardViewProps {
  user: AuthenticatedUserProfile;
  initialEmergencyOverview: InitialEmergencyOverview;
}

const ADMIN_NAV_ITEMS = buildRoleSidebarNav([
  { id: "ai-copilot", label: "AI Copilot", icon: <CopilotSparkIcon /> },
  { id: "patient-records", label: "Patient Records", icon: <DocumentRecordsIcon /> },
  { id: "appointments", label: "Appointments", icon: <CalendarIcon /> },
  { id: "departments", label: "Departments", icon: <BuildingDeptIcon /> },
  { id: "staff-management", label: "Staff Management", icon: <PatientsGroupIcon /> },
  { id: "reports", label: "Reports & Analytics", icon: <ChartBarsIcon /> },
  { id: "emergency", label: "Emergency Management", icon: <SirenAlertIcon /> },
  { id: "settings", label: "System Settings", icon: <SettingsGearIcon /> },
]);

const OVERVIEW_ICON_MAP: Record<string, React.ReactNode> = {
  "total-patients": <PatientsGroupIcon width={20} height={20} />,
  "total-doctors": <StethoscopeIcon width={20} height={20} />,
  "total-staff": <PatientsGroupIcon width={20} height={20} />,
  "available-beds": <BedIcon width={20} height={20} />,
  "occupied-beds": <BedIcon width={20} height={20} />,
  "todays-appointments": <CalendarIcon width={20} height={20} />,
  "emergency-cases": <SirenAlertIcon width={20} height={20} />,
};

export function AdminDashboardView({
  user,
  initialEmergencyOverview,
}: AdminDashboardViewProps) {
  const [activeNav, setActiveNav] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [modal, setModal] = useState<WorkspaceDetailModalState | null>(null);
  const {
    requests,
    fleet,
    summary,
    actionMessage,
    assignAmbulance,
    updateRequestStatus,
    updateFleetAvailability,
  } = useEmergencyFleet(initialEmergencyOverview);

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ADMIN_RECENT_ACTIVITIES;
    return ADMIN_RECENT_ACTIVITIES.filter(
      (a) =>
        a.title.toLowerCase().includes(q) || a.detail.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const openModuleModal = (title: string, description: string, details?: string[]) => {
    setModal({ title, description, details });
  };

  return (
    <DashboardLayout
      user={user}
      navItems={ADMIN_NAV_ITEMS}
      activeNavId={activeNav}
      onSelectNav={(id) => {
        setActiveNav(id);
        if (id !== "dashboard") {
          const item = ADMIN_NAV_ITEMS.find((n) => n.id === id);
          openModuleModal(
            item?.label ?? "Workspace Module",
            `Signed in as ${user.fullName} (${user.roleName} · ${user.departmentName}). This module is ready for backend feature integration.`
          );
        }
      }}
      searchPlaceholder="Search anything..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={ADMIN_NOTIFICATIONS}
      heroHeading={`Welcome Back, ${user.fullName}!`}
      heroSubtitle="Manage your hospital operations with intelligent insights."
      heroStatus="System is running smoothly!"
      activeModal={modal}
      onCloseModal={() => setModal(null)}
    >
      {/* Overlapping Quick Access Row */}
      <div className={`${styles.grid3} ${styles.overlapRow}`}>
        <DashboardStatCard
          title="AI Chatbot"
          subtitle="Access the hospital AI assistant"
          icon={<ChatBotIcon width={24} height={24} />}
          tone="blue"
          showArrow
          onClick={() =>
            openModuleModal(
              "MediEdge AI Chatbot",
              "Local Ollama-powered assistant for hospital administration queries and policy lookup."
            )
          }
        />
        <DashboardStatCard
          title="AI Copilot"
          subtitle="Analyze hospital data & insights"
          icon={<ChartBarsIcon width={24} height={24} />}
          tone="green"
          showArrow
          onClick={() =>
            openModuleModal(
              "MediEdge AI Copilot",
              "Administrative analytics copilot for bed occupancy, staffing trends, and operational KPIs."
            )
          }
        />
        <DashboardStatCard
          title="Manage Accounts"
          subtitle="Create and manage users"
          icon={<PatientsGroupIcon width={24} height={24} />}
          tone="purple"
          showArrow
          onClick={() =>
            openModuleModal(
              "Manage Accounts",
              "Create staff accounts, assign hospital roles (Admin, Doctor, Nurse, Receptionist), and manage department access."
            )
          }
        />
      </div>

      {/* Hospital Overview */}
      <div>
        <div className={styles.sectionHeaderRow}>
          <h2 className={styles.sectionTitle}>Hospital Overview</h2>
          <button
            type="button"
            className={styles.viewAllBtn}
            onClick={() =>
              openModuleModal(
                "Detailed Hospital Reports",
                "Comprehensive operational metrics across all departments.",
                ADMIN_OVERVIEW_STATS.map((s) => `${s.label}: ${s.value}`)
              )
            }
          >
            <span>View Detailed Reports →</span>
          </button>
        </div>

        <div className={styles.grid7}>
          {ADMIN_OVERVIEW_STATS.map((stat) => (
            <DashboardStatCard
              key={stat.id}
              title={stat.label}
              value={stat.value}
              icon={OVERVIEW_ICON_MAP[stat.id]}
              tone={stat.tone}
              layout="vertical"
            />
          ))}
        </div>
      </div>

      {/* Bottom 3-Column Section */}
      <div className={styles.grid3Equal}>
        <DashboardSection title="Quick Access">
          <div className={styles.quickGrid3x2}>
            <DashboardFeatureCard
              label="Create New Account"
              icon={<UserPlusIcon width={19} height={19} />}
              tone="blue"
              onClick={() =>
                openModuleModal("Create New Account", "Staff account onboarding workflow.")
              }
            />
            <DashboardFeatureCard
              label="Manage Staff"
              icon={<PatientsGroupIcon width={19} height={19} />}
              tone="cyan"
              onClick={() =>
                openModuleModal("Manage Staff", "View and update hospital staff directories.")
              }
            />
            <DashboardFeatureCard
              label="Manage Departments"
              icon={<BuildingDeptIcon width={19} height={19} />}
              tone="purple"
              onClick={() =>
                openModuleModal("Manage Departments", "Configure clinical & operational departments.")
              }
            />
            <DashboardFeatureCard
              label="Patient Records"
              icon={<DocumentRecordsIcon width={19} height={19} />}
              tone="blue"
              onClick={() =>
                openModuleModal("Patient Records", "Access centralized hospital patient directory.")
              }
            />
            <DashboardFeatureCard
              label="Hospital Reports"
              icon={<ChartBarsIcon width={19} height={19} />}
              tone="green"
              onClick={() =>
                openModuleModal("Hospital Reports", "Generate daily and monthly hospital summaries.")
              }
            />
            <DashboardFeatureCard
              label="Emergency Management"
              icon={<SirenAlertIcon width={19} height={19} />}
              tone="red"
              onClick={() =>
                openModuleModal("Emergency Management", "Monitor active emergency triage and dispatch.")
              }
            />
          </div>
        </DashboardSection>

        <DashboardSection
          title="Recent Activities"
          actionLabel="View All"
          onAction={() =>
            openModuleModal(
              "All Recent Activities",
              "Recent administrative and clinical audit events.",
              ADMIN_RECENT_ACTIVITIES.map((a) => `${a.title} — ${a.detail} (${a.time})`)
            )
          }
        >
          <div className={styles.listStack}>
            {filteredActivities.map((act) => (
              <div key={act.id} className={styles.listRow}>
                <div className={styles.listRowLeft}>
                  <span
                    className={`${styles.iconCircle} ${styles.iconCircleSm} ${
                      act.tone === "blue"
                        ? styles.toneBlue
                        : act.tone === "amber"
                          ? styles.toneAmber
                          : act.tone === "green"
                            ? styles.toneGreen
                            : styles.tonePurple
                    }`}
                  >
                    <DocumentRecordsIcon width={16} height={16} />
                  </span>
                  <div>
                    <div className={styles.listPrimary}>{act.title}</div>
                    <div className={styles.listSecondary}>{act.detail}</div>
                  </div>
                </div>
                <span className={styles.listTime}>{act.time}</span>
              </div>
            ))}
          </div>
        </DashboardSection>

        <DashboardSection
          title="System Notifications"
          badgeCount={ADMIN_NOTIFICATIONS.length}
          actionLabel="View All"
          onAction={() =>
            openModuleModal(
              "System Notifications",
              "Latest platform updates and maintenance notices.",
              ADMIN_NOTIFICATIONS.map((n) => `${n.title}: ${n.description} (${n.time})`)
            )
          }
        >
          <div className={styles.listStack}>
            {ADMIN_NOTIFICATIONS.map((note, idx) => (
              <div key={note.id} className={styles.listRow}>
                <div className={styles.listRowLeft}>
                  <span
                    className={`${styles.iconCircle} ${styles.iconCircleSm} ${
                      idx === 0 ? styles.toneBlue : styles.toneAmber
                    }`}
                  >
                    {idx === 0 ? (
                      <BellIcon width={16} height={16} />
                    ) : (
                      <WarningTriangleIcon width={16} height={16} />
                    )}
                  </span>
                  <div>
                    <div className={styles.listPrimary}>{note.title}</div>
                    <div className={styles.listSecondary}>{note.description}</div>
                  </div>
                </div>
                <span className={styles.listTime}>{note.time}</span>
              </div>
            ))}
          </div>
        </DashboardSection>
      </div>

      {/* Emergency Management & Ambulance Fleet (PostgreSQL-backed) */}
      {actionMessage && (
        <div
          className={`${styles.feedbackBanner} ${
            actionMessage.tone === "success"
              ? styles.feedbackSuccess
              : styles.feedbackError
          }`}
          role="status"
        >
          {actionMessage.text}
        </div>
      )}

      <div className={styles.gridAsymmetric}>
        <ActiveEmergencyRequestsSection
          requests={requests}
          fleet={fleet}
          canManage
          onAssignAmbulance={assignAmbulance}
          onUpdateStatus={updateRequestStatus}
        />

        <AmbulanceStatusSection
          fleet={fleet}
          summary={summary}
          canManage
          onUpdateAvailability={updateFleetAvailability}
        />
      </div>
    </DashboardLayout>
  );
}
