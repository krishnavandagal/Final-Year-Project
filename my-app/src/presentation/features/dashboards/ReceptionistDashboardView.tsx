"use client";

import { useMemo, useRef, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  InitialEmergencyOverview,
  useEmergencyFleet,
} from "@/hooks/useEmergencyFleet";
import {
  RECEPTION_NOTIFICATIONS,
  RECEPTION_PENDING_TASKS,
  RECEPTION_QUEUE,
  RECEPTION_REGISTRATION_TREND,
} from "@/lib/mock/dashboardMockData";
import { ActiveEmergencyRequestsSection } from "@/presentation/components/dashboard/ActiveEmergencyRequestsSection";
import { AmbulanceRequestFormSection } from "@/presentation/components/dashboard/AmbulanceRequestFormSection";
import { AmbulanceStatusSection } from "@/presentation/components/dashboard/AmbulanceStatusSection";
import { SparklineChart } from "@/presentation/components/dashboard/DashboardChart";
import { DashboardFeatureCard } from "@/presentation/components/dashboard/DashboardFeatureCard";
import {
  BuildingDeptIcon,
  CalendarIcon,
  ChatBotIcon,
  CheckSolidCircleIcon,
  ClipboardCheckIcon,
  ClockIcon,
  DocumentRecordsIcon,
  PatientsGroupIcon,
  SearchMagnifierIcon,
  StethoscopeIcon,
  UserPlusIcon,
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
  MedicalHeartPulseIcon,
} from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/dashboard.module.css";

interface ReceptionistDashboardViewProps {
  user: AuthenticatedUserProfile;
  initialEmergencyOverview: InitialEmergencyOverview;
}

const RECEPTION_NAV_ITEMS = buildRoleSidebarNav([
  { id: "patient-registration", label: "Patient Registration", icon: <UserPlusIcon /> },
  { id: "appointment-scheduling", label: "Appointment Scheduling", icon: <CalendarIcon /> },
  { id: "patient-checkin", label: "Patient Check-in", icon: <CheckSolidCircleIcon /> },
  { id: "appointment-queue", label: "Appointment Queue", icon: <PatientsGroupIcon /> },
  { id: "patient-search", label: "Patient Search", icon: <SearchMagnifierIcon /> },
  { id: "department-info", label: "Department Info", icon: <BuildingDeptIcon /> },
  { id: "pending-tasks", label: "Pending Registration Tasks", icon: <ClipboardCheckIcon /> },
]);

export function ReceptionistDashboardView({
  user,
  initialEmergencyOverview,
}: ReceptionistDashboardViewProps) {
  const [activeNav, setActiveNav] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [queueFilter, setQueueFilter] = useState<"All" | "Waiting" | "In Progress" | "Upcoming">("All");
  const [tasks, setTasks] = useState(RECEPTION_PENDING_TASKS);
  const [modal, setModal] = useState<WorkspaceDetailModalState | null>(null);
  const [isRegisterFormOpen, setIsRegisterFormOpen] = useState(true);
  const registerFormRef = useRef<HTMLDivElement | null>(null);

  const { requests, fleet, summary, createRequest } = useEmergencyFleet(
    initialEmergencyOverview
  );

  const filteredQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RECEPTION_QUEUE.filter((item) => {
      const matchesStatus = queueFilter === "All" || item.status === queueFilter;
      const matchesQuery = !q || item.patientName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [queueFilter, searchQuery]);

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  return (
    <DashboardLayout
      user={user}
      navItems={RECEPTION_NAV_ITEMS}
      activeNavId={activeNav}
      onSelectNav={(id) => {
        setActiveNav(id);
        if (id !== "dashboard") {
          const item = RECEPTION_NAV_ITEMS.find((n) => n.id === id);
          setModal({
            title: item?.label ?? "Reception Module",
            description:
              id === "ai-chatbot"
                ? "MediEdge AI Chatbot for patient registration, scheduling, and front-desk assistance."
                : id === "profile"
                  ? `${user.fullName} · ${user.roleName} (${user.departmentName}) · ${user.employeeId} · ${user.email}`
                  : `Signed in as ${user.fullName} (${user.roleName} · ${user.departmentName}).`,
          });
        }
      }}
      searchPlaceholder="Search patients..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={RECEPTION_NOTIFICATIONS}
      heroHeading={`Welcome Back, ${user.fullName}!`}
      heroSubtitle="Reception. Assist. Care."
      heroStatus="All systems operational"
      activeModal={modal}
      onCloseModal={() => setModal(null)}
    >
      {/* Overlapping Stat Cards */}
      <div className={`${styles.grid4} ${styles.overlapRow}`}>
        <DashboardStatCard
          title="Today's Registrations"
          value={24}
          icon={<PatientsGroupIcon width={22} height={22} />}
          tone="blue"
          showArrow
          onClick={() =>
            setModal({
              title: "Today's Registrations",
              description: "24 patients registered at reception today.",
            })
          }
        />
        <DashboardStatCard
          title="Appointments Today"
          value={18}
          icon={<CalendarIcon width={22} height={22} />}
          tone="cyan"
          showArrow
        />
        <DashboardStatCard
          title="Patients in Queue"
          value={6}
          icon={<ClockIcon width={22} height={22} />}
          tone="blue"
          showArrow
        />
        <DashboardStatCard
          title="Check-in Rate"
          value="95%"
          icon={<CheckSolidCircleIcon width={22} height={22} />}
          tone="purple"
          showArrow
        />
      </div>

      {/* Middle 3-Column Row */}
      <div className={styles.grid3Equal}>
        <DashboardSection
          title="Appointment Queue"
          headerRight={
            <div className={styles.filterPills}>
              {(["All", "Waiting", "In Progress", "Upcoming"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setQueueFilter(tab)}
                  className={`${styles.filterPill} ${
                    queueFilter === tab ? styles.filterPillActive : ""
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          }
        >
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Patient Name</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredQueue.map((row) => (
                  <tr key={row.num}>
                    <td>{row.num}</td>
                    <td style={{ fontWeight: 600 }}>{row.patientName}</td>
                    <td>{row.time}</td>
                    <td>
                      <span
                        className={`${styles.badge} ${
                          row.status === "Waiting"
                            ? styles.badgeWarning
                            : row.status === "In Progress"
                              ? styles.badgeInfo
                              : styles.badgeSuccess
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DashboardSection>

        <DashboardSection
          title="Patient Registration"
          actionLabel="View All"
          onAction={() =>
            setModal({
              title: "Patient Registration Overview",
              description: "12 new registrations completed today (+8% trend).",
            })
          }
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <span className={`${styles.iconCircle} ${styles.iconCircleLg} ${styles.toneBlue}`}>
                <UserPlusIcon width={26} height={26} />
              </span>
              <div>
                <div className={styles.statValue} style={{ fontSize: "1.85rem" }}>12</div>
                <div className={styles.statLabel}>New Registrations (Today)</div>
              </div>
            </div>
            <span className={`${styles.badge} ${styles.badgeSuccess}`}>↑ 8%</span>
          </div>
          <SparklineChart
            points={RECEPTION_REGISTRATION_TREND}
            strokeColor="#0ea5a4"
            fillColor="rgba(14, 165, 164, 0.16)"
            ariaLabel="Patient registration trend"
          />
        </DashboardSection>

        <DashboardSection
          title="Pending Registration Tasks"
          actionLabel="View All"
          onAction={() =>
            setModal({
              title: "Pending Registration Tasks",
              description: "Follow-up items at reception.",
              details: tasks.map(
                (t) => `[${t.priority}] ${t.title} — ${t.time}`
              ),
            })
          }
        >
          <div className={styles.listStack}>
            {tasks.map((task) => (
              <label key={task.id} className={styles.taskRow}>
                <div className={styles.listRowLeft}>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className={styles.taskCheckbox}
                    aria-label={`Complete ${task.title}`}
                  />
                  <div>
                    <div
                      className={`${styles.listPrimary} ${
                        task.completed ? styles.taskDoneText : ""
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className={styles.listSecondary}>{task.time}</div>
                  </div>
                </div>
                <span
                  className={`${styles.badge} ${
                    task.priority === "High"
                      ? styles.badgeCritical
                      : task.priority === "Medium"
                        ? styles.badgeWarning
                        : styles.badgeInfo
                  }`}
                >
                  {task.priority}
                </span>
              </label>
            ))}
          </div>
        </DashboardSection>
      </div>

      {/* Bottom 3-Column Row */}
      <div className={styles.grid3Equal}>
        <DashboardSection
          title="Departments Information"
          actionLabel="View All"
          onAction={() =>
            setModal({
              title: "Hospital Departments",
              description: "Active outpatient & inpatient departments.",
              details: ["General Medicine", "Cardiology", "Orthopedics", "Emergency & Nursing"],
            })
          }
        >
          <div className={styles.quickGrid4}>
            <DashboardFeatureCard
              label="General Medicine"
              icon={<StethoscopeIcon width={18} height={18} />}
              tone="blue"
              onClick={() => setModal({ title: "General Medicine", description: "OPD Counters 1–3 open." })}
            />
            <DashboardFeatureCard
              label="Cardiology"
              icon={<MedicalHeartPulseIcon width={18} height={18} />}
              tone="blue"
              onClick={() => setModal({ title: "Cardiology", description: "Cardiology OPD open 09:00 AM – 05:00 PM." })}
            />
            <DashboardFeatureCard
              label="Orthopedics"
              icon={<DocumentRecordsIcon width={18} height={18} />}
              tone="cyan"
              onClick={() => setModal({ title: "Orthopedics", description: "Orthopedics Wing B open." })}
            />
            <DashboardFeatureCard
              label="Others"
              icon={<BuildingDeptIcon width={18} height={18} />}
              tone="purple"
              onClick={() => setModal({ title: "Other Departments", description: "Neurology, Pediatrics, Diagnostics." })}
            />
          </div>
        </DashboardSection>

        <DashboardSection title="Quick Actions">
          <div className={styles.quickGrid3x2}>
            <DashboardFeatureCard
              label="Register Patient"
              icon={<UserPlusIcon width={19} height={19} />}
              tone="blue"
              onClick={() => setModal({ title: "Register Patient", description: "Patient intake registration form." })}
            />
            <DashboardFeatureCard
              label="Book Appointment"
              icon={<CalendarIcon width={19} height={19} />}
              tone="purple"
              onClick={() => setModal({ title: "Book Appointment", description: "Schedule an outpatient appointment." })}
            />
            <DashboardFeatureCard
              label="Search Patient"
              icon={<SearchMagnifierIcon width={19} height={19} />}
              tone="green"
              onClick={() => setModal({ title: "Search Patient", description: "Look up existing patient records." })}
            />
          </div>
        </DashboardSection>

        <div className={styles.accentCardCyan}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
            <span className={`${styles.iconCircle} ${styles.iconCircleLg} ${styles.toneBlue}`}>
              <ChatBotIcon width={26} height={26} />
            </span>
            <div>
              <h2 className={styles.sectionTitle}>AI Chatbot</h2>
              <p className={styles.listSecondary} style={{ marginTop: "6px" }}>
                Get instant help for patient registration, appointments and more.
              </p>
              <button
                type="button"
                className={styles.primaryActionBtn}
                style={{ marginTop: "14px" }}
                onClick={() =>
                  setModal({
                    title: "MediEdge AI Chatbot",
                    description:
                      "Local AI assistant ready to help receptionists with registration workflows and department schedules.",
                  })
                }
              >
                <span>Chat Now</span>
                <ArrowRightIcon width={15} height={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Shared Emergency Requests & Ambulance Fleet Status */}
      <div className={styles.gridAsymmetric}>
        <ActiveEmergencyRequestsSection
          requests={requests}
          fleet={fleet}
          canManage={false}
          onOpenRegisterForm={() => {
            setIsRegisterFormOpen(true);
            setTimeout(() => {
              registerFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 60);
          }}
        />

        <AmbulanceStatusSection
          fleet={fleet}
          summary={summary}
          canManage={false}
        />
      </div>

      {isRegisterFormOpen && (
        <div ref={registerFormRef}>
          <AmbulanceRequestFormSection
            onSubmitRequest={createRequest}
            onCancel={() => setIsRegisterFormOpen(false)}
          />
        </div>
      )}
    </DashboardLayout>
  );
}
