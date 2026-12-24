"use client";

import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  InitialEmergencyOverview,
  useEmergencyFleet,
} from "@/hooks/useEmergencyFleet";
import {
  ADMIN_OVERVIEW_STATS,
  ADMIN_RECENT_ACTIVITIES,
} from "@/lib/mock/dashboardMockData";
import { ActiveEmergencyRequestsSection } from "@/presentation/components/dashboard/ActiveEmergencyRequestsSection";
import { AmbulanceStatusSection } from "@/presentation/components/dashboard/AmbulanceStatusSection";
import {
  BedIcon,
  CalendarIcon,
  ChartBarsIcon,
  ChatBotIcon,
  DocumentRecordsIcon,
  PatientsGroupIcon,
  SirenAlertIcon,
  StethoscopeIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { WorkspaceDetailModalState } from "@/presentation/components/dashboard/DashboardLayout";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { AdminWorkspaceShell } from "@/presentation/features/dashboards/admin/AdminWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface AdminDashboardViewProps {
  user: AuthenticatedUserProfile;
  initialEmergencyOverview: InitialEmergencyOverview;
}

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
  const {
    requests,
    fleet,
    summary,
    actionMessage,
    assignAmbulance,
    updateRequestStatus,
    updateFleetAvailability,
  } = useEmergencyFleet(initialEmergencyOverview);

  const filterActivities = (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return ADMIN_RECENT_ACTIVITIES;
    return ADMIN_RECENT_ACTIVITIES.filter(
      (a) =>
        a.title.toLowerCase().includes(q) || a.detail.toLowerCase().includes(q)
    );
  };

  return (
    <AdminWorkspaceShell
      user={user}
      heroHeading={`Welcome Back, ${user.fullName}!`}
      heroSubtitle="Manage your hospital operations with intelligent insights."
      heroStatus="System is running smoothly!"
    >
      {({ searchQuery, openModal }) => {
        const filteredActivities = filterActivities(searchQuery);
        const openModuleModal = (
          title: string,
          description: string,
          details?: string[]
        ) => {
          openModal({ title, description, details } as WorkspaceDetailModalState);
        };

        return (
          <>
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

      {/* Row 2: Two-Column Equal-Height Layout (Recent Activities + Ambulance Status) */}
      <div className={styles.equalHeightGrid2}>
        <DashboardSection
          title="Recent Activities"
          actionLabel="View All"
          className={styles.equalHeightCard}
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

        <AmbulanceStatusSection
          fleet={fleet}
          summary={summary}
          canManage
          viewAllHref="/dashboard/admin#active-emergency-requests"
          className={styles.equalHeightCard}
          onUpdateAvailability={updateFleetAvailability}
        />
      </div>

      {/* Row 3: Full-Width Active Emergency Requests */}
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

      <div id="active-emergency-requests">
        <ActiveEmergencyRequestsSection
          requests={requests}
          fleet={fleet}
          canManage
          onAssignAmbulance={assignAmbulance}
          onUpdateStatus={updateRequestStatus}
        />
      </div>
          </>
        );
      }}
    </AdminWorkspaceShell>
  );
}
