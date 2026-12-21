"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  AMBULANCE_NOTIFICATIONS,
  AMBULANCE_REQUESTS,
} from "@/lib/mock/dashboardMockData";
import { DonutStatusChart } from "@/presentation/components/dashboard/DashboardChart";
import {
  AmbulanceIcon,
  BuildingDeptIcon,
  ChartBarsIcon,
  ChatBotIcon,
  CheckSolidCircleIcon,
  ClockIcon,
  DocumentRecordsIcon,
  MapPinIcon,
  PulseMiniIcon,
  WarningTriangleIcon,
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
  UserOutlineIcon,
} from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/dashboard.module.css";

interface AmbulanceDashboardViewProps {
  user: AuthenticatedUserProfile;
}

const AMBULANCE_NAV_ITEMS = buildRoleSidebarNav([
  { id: "emergency-dispatch", label: "Emergency Dispatch", icon: <AmbulanceIcon /> },
  { id: "active-requests", label: "Active Emergency Requests", icon: <PulseMiniIcon /> },
  { id: "assigned-ambulance", label: "Assigned Ambulance Details", icon: <DocumentRecordsIcon /> },
  { id: "patient-pickup", label: "Patient Pickup Information", icon: <MapPinIcon /> },
  { id: "hospital-destination", label: "Hospital Destination", icon: <BuildingDeptIcon /> },
  { id: "handover-status", label: "Emergency Handover Status", icon: <CheckSolidCircleIcon /> },
  { id: "availability-status", label: "Availability Status", icon: <ChartBarsIcon /> },
]);

export function AmbulanceDashboardView({ user }: AmbulanceDashboardViewProps) {
  const [activeNav, setActiveNav] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [isReadyForDispatch, setIsReadyForDispatch] = useState(true);
  const [modal, setModal] = useState<WorkspaceDetailModalState | null>(null);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return AMBULANCE_REQUESTS;
    return AMBULANCE_REQUESTS.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.priority.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <DashboardLayout
      user={user}
      navItems={AMBULANCE_NAV_ITEMS}
      activeNavId={activeNav}
      onSelectNav={(id) => {
        setActiveNav(id);
        if (id !== "dashboard") {
          const item = AMBULANCE_NAV_ITEMS.find((n) => n.id === id);
          setModal({
            title: item?.label ?? "Ambulance Operations",
            description:
              id === "ai-chatbot"
                ? "MediEdge AI Chatbot for pre-hospital triage guidance and dispatch coordination."
                : id === "profile"
                  ? `${user.fullName} · ${user.roleName} (${user.departmentName}) · ${user.employeeId} · ${user.email}`
                  : `Signed in as ${user.fullName} (${user.roleName} · ${user.departmentName}).`,
          });
        }
      }}
      searchPlaceholder="Search anything..."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={AMBULANCE_NOTIFICATIONS}
      heroHeading={`Welcome Back, ${user.fullName}!`}
      heroSubtitle="Be ready. Respond faster."
      heroStatus="All systems operational."
      activeModal={modal}
      onCloseModal={() => setModal(null)}
    >
      {/* Overlapping Stat Cards */}
      <div className={`${styles.grid4} ${styles.overlapRow}`}>
        <DashboardStatCard
          title="Active Calls"
          value={5}
          icon={<AmbulanceIcon width={22} height={22} />}
          tone="blue"
          showArrow
          onClick={() =>
            setModal({
              title: "Active Emergency Calls",
              description: "5 active emergency dispatch calls currently assigned.",
            })
          }
        />
        <DashboardStatCard
          title="Average Response Time"
          value="12 min"
          icon={<ClockIcon width={22} height={22} />}
          tone="cyan"
          showArrow
        />
        <DashboardStatCard
          title="Available Ambulances"
          value={3}
          icon={<AmbulanceIcon width={22} height={22} />}
          tone="purple"
          showArrow
        />
        <DashboardStatCard
          title="Critical Alerts"
          value={1}
          icon={<WarningTriangleIcon width={22} height={22} />}
          tone="red"
          showArrow
        />
      </div>

      {/* Middle 3-Column Section */}
      <div className={styles.grid3Equal}>
        <DashboardSection
          title="Emergency Dispatch"
          actionLabel="View All"
          onAction={() =>
            setModal({
              title: "Emergency Dispatch Queue",
              description: "Current high-priority dispatch assignment.",
              details: [
                "Priority: High Priority — Accident Alert",
                "Location: Dehu Road (2 min ago)",
                "Assigned Unit: AMB-04",
              ],
            })
          }
        >
          <div className={styles.dispatchWrap}>
            <div className={styles.mapPreview} aria-label="Dispatch location map preview">
              <div className={styles.mapPinBadge}>
                <MapPinIcon width={20} height={20} />
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "10px" }}>
              <div>
                <span className={`${styles.badge} ${styles.badgeCritical}`}>
                  High Priority
                </span>
                <div className={styles.statTitle} style={{ marginTop: "8px" }}>
                  Accident Alert
                </div>
                <div className={styles.listSecondary} style={{ marginTop: "6px" }}>
                  Dehu Road · 2 min ago
                </div>
              </div>
              <button
                type="button"
                className={styles.primaryActionBtn}
                onClick={() =>
                  setModal({
                    title: "Dispatch Details — Accident Alert",
                    description: "Location: NH-48, Dehu Road · Requested 2 min ago.",
                    details: [
                      "Priority: High Priority",
                      "Patient: Emily Davis (Age: 45 · Female)",
                      "Destination: MediEdge Hospital ER",
                    ],
                  })
                }
              >
                <span>View Details</span>
                <ArrowRightIcon width={14} height={14} />
              </button>
            </div>
          </div>
        </DashboardSection>

        <DashboardSection
          title="Active Emergency Requests"
          actionLabel="View All"
          onAction={() =>
            setModal({
              title: "All Active Emergency Requests",
              description: "Live incoming emergency calls.",
              details: AMBULANCE_REQUESTS.map(
                (r) => `[${r.priority}] ${r.title} — ${r.location} (${r.time})`
              ),
            })
          }
        >
          <div className={styles.listStack}>
            {filteredRequests.map((req) => (
              <div key={req.id} className={styles.listRow}>
                <div className={styles.listRowLeft}>
                  <span
                    className={`${styles.badge} ${
                      req.priority === "Critical"
                        ? styles.badgeCritical
                        : req.priority === "High"
                          ? styles.badgeWarning
                          : styles.badgeInfo
                    }`}
                  >
                    {req.priority}
                  </span>
                  <div>
                    <div className={styles.listPrimary}>{req.title}</div>
                    <div className={styles.listSecondary}>{req.location}</div>
                  </div>
                </div>
                <span className={styles.listTime}>{req.time}</span>
              </div>
            ))}
          </div>
        </DashboardSection>

        <DashboardSection
          title="Ambulance Status"
          actionLabel="View All"
          onAction={() =>
            setModal({
              title: "Fleet Availability",
              description: "75% fleet readiness across 4 active units.",
              details: ["Available: 3", "On Duty: 1", "Out of Service: 1"],
            })
          }
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <DonutStatusChart percentage={75} />
            <div className={styles.listStack} style={{ gap: "6px" }}>
              <div className={styles.listPrimary}>● Available (3)</div>
              <div className={styles.listPrimary}>● On Duty (1)</div>
              <div className={styles.listSecondary}>● Out of Service (1)</div>
            </div>
          </div>

          <button
            type="button"
            className={styles.listRow}
            style={{ width: "100%", marginTop: "14px", cursor: "pointer", justifyContent: "center" }}
            onClick={() => setIsReadyForDispatch((prev) => !prev)}
          >
            <AmbulanceIcon width={18} height={18} style={{ color: "#0b68d6" }} />
            <span className={styles.listPrimary}>
              {isReadyForDispatch ? "Ready for Dispatch" : "On Active Standby"}
            </span>
          </button>
        </DashboardSection>
      </div>

      {/* Bottom 3-Column Section */}
      <div className={styles.grid3Equal}>
        <DashboardSection title="Patient Pickup Information">
          <div className={styles.listStack}>
            <div className={styles.listRow}>
              <div className={styles.listRowLeft}>
                <span className={`${styles.iconCircle} ${styles.iconCircleSm} ${styles.toneBlue}`}>
                  <UserOutlineIcon width={16} height={16} />
                </span>
                <div>
                  <div className={styles.listPrimary}>Emily Davis</div>
                  <div className={styles.listSecondary}>Age: 45 · Female</div>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className={styles.listPrimary}>Dehu Road</div>
                <div className={styles.listSecondary}>Pickup: 10 min</div>
              </div>
            </div>
            <button
              type="button"
              className={styles.primaryActionBtn}
              onClick={() =>
                setModal({
                  title: "MediEdge AI Chatbot",
                  description:
                    "Pre-hospital emergency assistant for ambulance triage and handover checklists.",
                })
              }
            >
              <ChatBotIcon width={16} height={16} />
              <span>Open AI Chatbot</span>
            </button>
          </div>
        </DashboardSection>

        <DashboardSection title="Emergency Handover Status">
          <div
            className={styles.listRow}
            style={{
              background: "linear-gradient(135deg, #e2fbf1 0%, #eaf9f8 100%)",
              borderColor: "#b8eed8",
              padding: "16px",
            }}
          >
            <div className={styles.listRowLeft}>
              <span className={`${styles.iconCircle} ${styles.toneGreen}`}>
                <CheckSolidCircleIcon width={20} height={20} />
              </span>
              <div>
                <div className={styles.statTitle}>Completed</div>
                <div className={styles.listSecondary}>
                  MediEdge Hospital ER · Handed over 5 min ago
                </div>
              </div>
            </div>
          </div>
        </DashboardSection>

        <div className={styles.accentCardAlert}>
          <div className={styles.sectionHeaderRow}>
            <div className={styles.sectionTitleGroup}>
              <WarningTriangleIcon width={20} height={20} style={{ color: "#e11d48" }} />
              <h2 className={styles.sectionTitle}>Emergency Alerts</h2>
            </div>
          </div>
          <div className={styles.listPrimary}>
            Trauma Case — Immediate Response Required
          </div>
          <div className={styles.listSecondary} style={{ marginTop: "6px" }}>
            NH-48, Near Dehu Road · 2 min ago
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
