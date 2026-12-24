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

interface ReceptionistCheckInViewProps {
  user: AuthenticatedUserProfile;
}

const CHECKIN_BADGE_MAP: Record<PatientCheckInStatus, string> = {
  Waiting: styles.badgeAmber,
  "Checked In": styles.badgeBlue,
  "In Consultation": styles.badgePurple,
  Completed: styles.badgeGreen,
};

export function ReceptionistCheckInView({ user }: ReceptionistCheckInViewProps) {
  const [records, setRecords] = useState<ReceptionistAppointmentRecord[]>(
    INITIAL_RECEPTIONIST_APPOINTMENTS
  );
  const [statusFilter, setStatusFilter] = useState<"All" | PatientCheckInStatus>(
    "All"
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const summary = useMemo(() => {
    const waiting = records.filter((r) => r.checkInStatus === "Waiting").length;
    const checkedIn = records.filter(
      (r) => r.checkInStatus === "Checked In"
    ).length;
    const inConsult = records.filter(
      (r) => r.checkInStatus === "In Consultation"
    ).length;
    const completed = records.filter(
      (r) => r.checkInStatus === "Completed"
    ).length;
    return { waiting, checkedIn, inConsult, completed };
  }, [records]);

  const updateCheckIn = (
    apt: ReceptionistAppointmentRecord,
    nextStatus: PatientCheckInStatus
  ) => {
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setRecords((prev) =>
      prev.map((item) =>
        item.appointmentId === apt.appointmentId
          ? {
              ...item,
              checkInStatus: nextStatus,
              arrivalTime: item.arrivalTime ?? nowTime,
              status: nextStatus === "Completed" ? "Completed" : "Confirmed",
            }
          : item
      )
    );
    setFeedback(
      `Check-in updated: ${apt.patientName} (${apt.appointmentId}) is now ${nextStatus}.`
    );
  };

  return (
    <ReceptionistWorkspaceShell
      user={user}
      heroHeading="Patient Check-in"
      heroSubtitle="Verify patient registration and appointment slots, mark arrivals, and update check-in status."
      heroStatus={`${summary.waiting} waiting · ${summary.checkedIn} checked in`}
      searchPlaceholder="Search by Patient ID, name, Appointment ID, or doctor..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = records.filter((item) => {
          const matchesStatus =
            statusFilter === "All" || item.checkInStatus === statusFilter;
          const matchesQuery =
            !q ||
            item.patientId.toLowerCase().includes(q) ||
            item.patientName.toLowerCase().includes(q) ||
            item.appointmentId.toLowerCase().includes(q) ||
            item.doctorName.toLowerCase().includes(q) ||
            item.department.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        });

        return (
          <>
            <div className={`${styles.grid4} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Waiting Arrival"
                value={summary.waiting}
                subtitle="Scheduled today"
                icon={<ClockIcon width={22} height={22} />}
                tone="amber"
              />
              <DashboardStatCard
                title="Checked In"
                value={summary.checkedIn}
                subtitle="Ready in waiting area"
                icon={<CheckSolidCircleIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title="In Consultation"
                value={summary.inConsult}
                subtitle="Currently with doctor"
                icon={<PatientsGroupIcon width={22} height={22} />}
                tone="purple"
              />
              <DashboardStatCard
                title="Completed"
                value={summary.completed}
                subtitle="Visits finished"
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
              title="Front-Desk Check-in Verification"
              subtitle="Verify appointment arrival and advance patient status from Waiting to Completed."
              headerRight={
                <select
                  aria-label="Filter check-in records by status"
                  className={styles.filterSelect}
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(
                      e.target.value as "All" | PatientCheckInStatus
                    )
                  }
                >
                  <option value="All">All Statuses</option>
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
                      <th>Patient ID</th>
                      <th>Patient Name</th>
                      <th>Appointment ID</th>
                      <th>Doctor & Dept</th>
                      <th>Appt Time</th>
                      <th>Arrival Time</th>
                      <th>Check-in Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((item) => (
                      <tr key={item.appointmentId}>
                        <td>
                          <strong>{item.patientId}</strong>
                        </td>
                        <td>{item.patientName}</td>
                        <td>{item.appointmentId}</td>
                        <td>
                          <div className={styles.listPrimary}>
                            {item.doctorName}
                          </div>
                          <div className={styles.listSecondary}>
                            {item.department}
                          </div>
                        </td>
                        <td>{item.appointmentTime}</td>
                        <td>{item.arrivalTime ?? "Not arrived"}</td>
                        <td>
                          <span
                            className={`${styles.badge} ${
                              CHECKIN_BADGE_MAP[item.checkInStatus]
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
                                onClick={() => updateCheckIn(item, "Checked In")}
                              >
                                Check In
                              </button>
                            )}
                            {item.checkInStatus === "Checked In" && (
                              <button
                                type="button"
                                className={styles.tableActionBtn}
                                onClick={() =>
                                  updateCheckIn(item, "In Consultation")
                                }
                              >
                                Start Consult
                              </button>
                            )}
                            {item.checkInStatus === "In Consultation" && (
                              <button
                                type="button"
                                className={styles.tableSecondaryBtn}
                                onClick={() => updateCheckIn(item, "Completed")}
                              >
                                Complete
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
