"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  DOCTOR_APPOINTMENTS,
  DOCTOR_CONSULT_TREND,
  DOCTOR_NOTIFICATIONS,
  DOCTOR_PATIENT_TREND,
  DOCTOR_RECENT_ACTIVITY,
} from "@/lib/mock/dashboardMockData";
import { SparklineChart } from "@/presentation/components/dashboard/DashboardChart";
import {
  BuildingDeptIcon,
  CalendarIcon,
  ChartBarsIcon,
  ChatBotIcon,
  ClockIcon,
  CopilotSparkIcon,
  DocumentRecordsIcon,
  PatientsGroupIcon,
  SirenAlertIcon,
  StethoscopeIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import {
  DashboardLayout,
  WorkspaceDetailModalState,
} from "@/presentation/components/dashboard/DashboardLayout";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { buildRoleSidebarNav } from "@/presentation/components/dashboard/sidebarNavigation";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import {
  ArrowRightIcon,
  ShieldCheckSolidIcon,
} from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/dashboard.module.css";

interface DoctorDashboardViewProps {
  user: AuthenticatedUserProfile;
}

const DOCTOR_NAV_ITEMS = buildRoleSidebarNav([
  { id: "ai-copilot", label: "AI Copilot (Read Only)", icon: <CopilotSparkIcon /> },
  { id: "my-patients", label: "My Patients", icon: <PatientsGroupIcon /> },
  { id: "patient-records", label: "Patient Records", icon: <DocumentRecordsIcon /> },
  { id: "appointments", label: "Appointments", icon: <CalendarIcon /> },
  { id: "department-info", label: "Department Info", icon: <BuildingDeptIcon /> },
  { id: "emergency-guide", label: "Emergency Guide", icon: <SirenAlertIcon /> },
  { id: "my-reports", label: "My Reports", icon: <ChartBarsIcon /> },
]);

export function DoctorDashboardView({ user }: DoctorDashboardViewProps) {
  const [activeNav, setActiveNav] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "In Progress" | "Upcoming">("All");
  const [modal, setModal] = useState<WorkspaceDetailModalState | null>(null);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DOCTOR_APPOINTMENTS.filter((apt) => {
      const matchesStatus = statusFilter === "All" || apt.status === statusFilter;
      const matchesQuery =
        !q ||
        apt.patientName.toLowerCase().includes(q) ||
        apt.department.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [searchQuery, statusFilter]);

  const openModal = (title: string, description: string, details?: string[]) => {
    setModal({ title, description, details });
  };

  return (
    <DashboardLayout
      user={user}
      navItems={DOCTOR_NAV_ITEMS}
      activeNavId={activeNav}
      onSelectNav={(id) => {
        setActiveNav(id);
        if (id !== "dashboard") {
          const item = DOCTOR_NAV_ITEMS.find((n) => n.id === id);
          openModal(
            item?.label ?? "Doctor Workspace",
            `Signed in as Dr. ${user.fullName} (${user.departmentName}). This section is ready for clinical API integration.`
          );
        }
      }}
      searchPlaceholder="Search anything..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={DOCTOR_NOTIFICATIONS}
      heroHeading={`Welcome Back, Dr. ${user.fullName}!`}
      heroSubtitle="Smarter healthcare. Better patient care."
      heroStatus="You're all set for today's consultations."
      activeModal={modal}
      onCloseModal={() => setModal(null)}
    >
      {/* Overlapping Quick Access Cards */}
      <div className={`${styles.grid4} ${styles.overlapRow}`}>
        <DashboardStatCard
          title="AI Chatbot"
          subtitle="Get instant help"
          icon={<ChatBotIcon width={23} height={23} />}
          tone="blue"
          showArrow
          onClick={() =>
            openModal(
              "AI Chatbot",
              "Clinical assistant for quick medical guideline queries and hospital SOPs."
            )
          }
        />
        <DashboardStatCard
          title="AI Copilot"
          subtitle="View insights (Read Only)"
          icon={<ChartBarsIcon width={23} height={23} />}
          tone="green"
          showArrow
          onClick={() =>
            openModal(
              "AI Copilot (Read Only)",
              "Read-only clinical summaries and patient cohort trends."
            )
          }
        />
        <DashboardStatCard
          title="My Patients"
          subtitle="Access patient records"
          icon={<PatientsGroupIcon width={23} height={23} />}
          tone="blue"
          showArrow
          onClick={() =>
            openModal(
              "My Patients",
              "48 assigned patients under your active supervision."
            )
          }
        />
        <DashboardStatCard
          title="Appointments"
          subtitle="Manage appointments"
          icon={<CalendarIcon width={23} height={23} />}
          tone="purple"
          showArrow
          onClick={() =>
            openModal(
              "Today's Appointments",
              "View and manage today's scheduled patient consultations.",
              DOCTOR_APPOINTMENTS.map(
                (a) => `${a.time} — ${a.patientName} (${a.department}) [${a.status}]`
              )
            )
          }
        />
      </div>

      {/* Middle 3-Column Section */}
      <div className={styles.grid3Equal}>
        <DashboardSection
          title="Today's Appointments"
          headerRight={
            <div className={styles.filterPills}>
              {(["All", "In Progress", "Upcoming"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`${styles.filterPill} ${
                    statusFilter === tab ? styles.filterPillActive : ""
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          }
        >
          <div className={styles.listStack}>
            {filteredAppointments.map((apt) => (
              <div key={apt.id} className={styles.listRow}>
                <div className={styles.listRowLeft}>
                  <span className={`${styles.iconCircle} ${styles.iconCircleSm} ${styles.toneBlue}`}>
                    <CalendarIcon width={16} height={16} />
                  </span>
                  <div>
                    <div className={styles.listPrimary}>
                      {apt.time} · {apt.patientName}
                    </div>
                    <div className={styles.listSecondary}>{apt.department}</div>
                  </div>
                </div>
                <span
                  className={`${styles.badge} ${
                    apt.status === "In Progress"
                      ? styles.badgeInfo
                      : styles.badgeWarning
                  }`}
                >
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
        </DashboardSection>

        <DashboardSection
          title="Your Patients"
          actionLabel="View All"
          onAction={() =>
            openModal(
              "Your Patients",
              "48 assigned patients (+12% compared to last month)."
            )
          }
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <span className={`${styles.iconCircle} ${styles.iconCircleLg} ${styles.toneBlue}`}>
                <PatientsGroupIcon width={26} height={26} />
              </span>
              <div>
                <div className={styles.statValue} style={{ fontSize: "1.85rem" }}>48</div>
                <div className={styles.statLabel}>Assigned Patients</div>
              </div>
            </div>
            <span className={`${styles.badge} ${styles.badgeSuccess}`}>↑ 12%</span>
          </div>
          <SparklineChart
            points={DOCTOR_PATIENT_TREND}
            strokeColor="#0ea5a4"
            fillColor="rgba(14, 165, 164, 0.16)"
            ariaLabel="Assigned patients trend"
          />
        </DashboardSection>

        <DashboardSection
          title="Pending Consultations"
          actionLabel="View All"
          onAction={() =>
            openModal(
              "Pending Consultations",
              "6 consultations awaiting your clinical review."
            )
          }
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "12px" }}>
            <span className={`${styles.iconCircle} ${styles.iconCircleLg} ${styles.tonePurple}`}>
              <ClockIcon width={26} height={26} />
            </span>
            <div>
              <div className={styles.statValue} style={{ fontSize: "1.85rem" }}>6</div>
              <div className={styles.statLabel}>Awaiting Review</div>
            </div>
          </div>
          <SparklineChart
            points={DOCTOR_CONSULT_TREND}
            strokeColor="#9333ea"
            fillColor="rgba(147, 51, 234, 0.14)"
            ariaLabel="Pending consultations trend"
          />
        </DashboardSection>
      </div>

      {/* Bottom 2-Column Section */}
      <div className={styles.gridAsymmetric}>
        <DashboardSection
          title="Recent Patient Activity"
          actionLabel="View All"
          onAction={() =>
            openModal(
              "Recent Patient Activity",
              "Latest clinical record updates.",
              DOCTOR_RECENT_ACTIVITY.map((a) => `${a.title} (${a.time})`)
            )
          }
        >
          <div className={styles.listStack}>
            {DOCTOR_RECENT_ACTIVITY.map((item) => (
              <div key={item.id} className={styles.listRow}>
                <div className={styles.listRowLeft}>
                  <span
                    className={`${styles.iconCircle} ${styles.iconCircleSm} ${
                      item.tone === "green"
                        ? styles.toneGreen
                        : item.tone === "blue"
                          ? styles.toneBlue
                          : styles.tonePurple
                    }`}
                  >
                    <DocumentRecordsIcon width={16} height={16} />
                  </span>
                  <span className={styles.listPrimary}>{item.title}</span>
                </div>
                <span className={styles.listTime}>{item.time}</span>
              </div>
            ))}
          </div>
        </DashboardSection>

        <div className={styles.accentCardCyan}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
            <span className={`${styles.iconCircle} ${styles.iconCircleLg} ${styles.toneCyan}`}>
              <ShieldCheckSolidIcon width={26} height={26} />
            </span>
            <div>
              <h2 className={styles.sectionTitle}>Emergency Guidance</h2>
              <p className={styles.listSecondary} style={{ marginTop: "6px", maxWidth: "280px" }}>
                Quick access to emergency protocols and critical care guidelines.
              </p>
              <button
                type="button"
                className={styles.primaryActionBtn}
                style={{ marginTop: "14px" }}
                onClick={() =>
                  openModal(
                    "Emergency Protocols & Critical Care Guidelines",
                    "Standardized triage and acute stabilization protocols.",
                    [
                      "Code Blue — Cardiac Arrest ACLS Protocol",
                      "Stroke Fast-Track — CT & Thrombolysis Window",
                      "Trauma Triage — Airway, Breathing, Circulation Checklist",
                    ]
                  )
                }
              >
                <span>View Guide</span>
                <ArrowRightIcon width={15} height={15} />
              </button>
            </div>
          </div>
          <StethoscopeIcon width={54} height={54} style={{ color: "#0891b2", opacity: 0.45, flexShrink: 0 }} />
        </div>
      </div>
    </DashboardLayout>
  );
}
