"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  INITIAL_RECEPTIONIST_APPOINTMENTS,
  PatientCheckInStatus,
  ReceptionistAppointmentRecord,
} from "@/lib/mock/receptionistWorkspaceMockData";
import {
  CheckSolidCircleIcon,
  ClockIcon,
  PatientsGroupIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { ReceptionistWorkspaceShell } from "@/presentation/features/dashboards/receptionist/ReceptionistWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface ReceptionistQueueViewProps {
  user: AuthenticatedUserProfile;
}

const QUEUE_BADGE_MAP: Record<PatientCheckInStatus, string> = {
  Waiting: styles.badgeAmber,
  "Checked In": styles.badgeBlue,
  "In Consultation": styles.badgePurple,
  Completed: styles.badgeGreen,
};

export function ReceptionistQueueView({ user }: ReceptionistQueueViewProps) {
  const [queueItems, setQueueItems] = useState<ReceptionistAppointmentRecord[]>(
    INITIAL_RECEPTIONIST_APPOINTMENTS
  );
  const [statusFilter, setStatusFilter] = useState<"All" | PatientCheckInStatus>(
    "All"
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const summary = useMemo(() => {
    const active = queueItems.filter(
      (i) => i.checkInStatus !== "Completed" && i.status !== "Cancelled"
    ).length;
    const waiting = queueItems.filter(
      (i) => i.checkInStatus === "Waiting" || i.checkInStatus === "Checked In"
    ).length;
    const inConsult = queueItems.filter(
      (i) => i.checkInStatus === "In Consultation"
    ).length;
    const completed = queueItems.filter(
      (i) => i.checkInStatus === "Completed"
    ).length;
    return { active, waiting, inConsult, completed };
  }, [queueItems]);

  const advanceStatus = (
    item: ReceptionistAppointmentRecord,
    nextStatus: PatientCheckInStatus
  ) => {
    setQueueItems((prev) =>
      prev.map((q) =>
        q.appointmentId === item.appointmentId
          ? {
              ...q,
              checkInStatus: nextStatus,
              queuePosition:
                nextStatus === "Completed" ? null : q.queuePosition,
            }
          : q
      )
    );
    setFeedback(
      `Queue updated: ${item.patientName} (${item.patientId}) moved to ${nextStatus}.`
    );
  };

  return (
    <ReceptionistWorkspaceShell
      user={user}
      heroHeading="Appointment Queue"
      heroSubtitle="Live outpatient queue position, check-in status, and doctor consultation flow."
      heroStatus={`${summary.active} patients currently in active queue`}
      searchPlaceholder="Search queue by patient name, Patient ID, doctor, or department..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = queueItems.filter((item) => {
          const matchesStatus =
            statusFilter === "All" || item.checkInStatus === statusFilter;
          const matchesQuery =
            !q ||
            item.patientName.toLowerCase().includes(q) ||
            item.patientId.toLowerCase().includes(q) ||
            item.doctorName.toLowerCase().includes(q) ||
            item.department.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        });

        return (
          <>
            <div className={`${styles.grid4} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Active Queue"
                value={summary.active}
                subtitle="Patients in OPD flow"
                icon={<PatientsGroupIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title="Waiting / Checked In"
                value={summary.waiting}
                subtitle="Awaiting doctor call"
                icon={<ClockIcon width={22} height={22} />}
                tone="amber"
              />
              <DashboardStatCard
                title="In Consultation"
                value={summary.inConsult}
                subtitle="Inside consultation room"
                icon={<PatientsGroupIcon width={22} height={22} />}
                tone="purple"
              />
              <DashboardStatCard
                title="Completed"
                value={summary.completed}
                subtitle="Cleared from queue"
                icon={<CheckSolidCircleIcon width={22} height={22} />}
                tone="green"
              />
            </div>

            {feedback && (
              <div
                className={`${styles.feedbackBanner} ${styles.feedbackSuccess}`}
                role="status"
              >
                {feedback}
              </div>
            )}

            <DashboardSection
              title="Live Appointment Queue"
              subtitle="Connected to appointment scheduling and front-desk check-in status."
              headerRight={
                <select
                  aria-label="Filter appointment queue by status"
                  className={styles.filterSelect}
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(
                      e.target.value as "All" | PatientCheckInStatus
                    )
                  }
                >
                  <option value="All">All Queue Statuses</option>
                  <option value="Waiting">Waiting</option>
                  <option value="Checked In">Checked In</option>
                  <option value="In Consultation">In Consultation</option>
                  <option value="Completed">Completed</option>
                </select>
              }
            >
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Queue Pos</th>
                      <th>Patient Name</th>
                      <th>Patient ID</th>
                      <th>Doctor Name</th>
                      <th>Department</th>
                      <th>Appt Time</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((item) => (
                      <tr key={item.appointmentId}>
                        <td>
                          <strong>
                            {item.queuePosition !== null
                              ? `#${item.queuePosition}`
                              : "—"}
                          </strong>
                        </td>
                        <td>{item.patientName}</td>
                        <td>{item.patientId}</td>
                        <td>{item.doctorName}</td>
                        <td>{item.department}</td>
                        <td>{item.appointmentTime}</td>
                        <td>
                          <span
                            className={`${styles.badge} ${
                              QUEUE_BADGE_MAP[item.checkInStatus]
                            }`}
                          >
                            {item.checkInStatus}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionRowCompact}>
                            {item.checkInStatus === "Waiting" && (
                              <button
                                type="button"
                                className={styles.tableActionBtn}
                                onClick={() =>
                                  advanceStatus(item, "Checked In")
                                }
                              >
                                Check In
                              </button>
                            )}
                            {item.checkInStatus === "Checked In" && (
                              <button
                                type="button"
                                className={styles.tableActionBtn}
                                onClick={() =>
                                  advanceStatus(item, "In Consultation")
                                }
                              >
                                Call Next
                              </button>
                            )}
                            {item.checkInStatus === "In Consultation" && (
                              <button
                                type="button"
                                className={styles.tableSecondaryBtn}
                                onClick={() => advanceStatus(item, "Completed")}
                              >
                                Mark Done
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DashboardSection>
          </>
        );
      }}
    </ReceptionistWorkspaceShell>
  );
}
