"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  DoctorAppointmentRecord,
  DoctorAppointmentStatus,
  INITIAL_DOCTOR_APPOINTMENTS,
} from "@/lib/mock/doctorWorkspaceMockData";
import {
  CalendarIcon,
  ClockIcon,
  CloseXIcon,
  PatientsGroupIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { ShieldCheckSolidIcon } from "@/presentation/components/icons/MediEdgeIcons";
import { DoctorWorkspaceShell } from "@/presentation/features/dashboards/doctor/DoctorWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface DoctorAppointmentsViewProps {
  user: AuthenticatedUserProfile;
}

const STATUS_BADGE_MAP: Record<DoctorAppointmentStatus, string> = {
  Confirmed: styles.badgeBlue,
  Pending: styles.badgeAmber,
  Completed: styles.badgeGreen,
  Cancelled: styles.badgeRed,
};

export function DoctorAppointmentsView({ user }: DoctorAppointmentsViewProps) {
  const [appointments, setAppointments] = useState<DoctorAppointmentRecord[]>(
    INITIAL_DOCTOR_APPOINTMENTS
  );
  const [bucketFilter, setBucketFilter] = useState<"All" | "Today" | "Upcoming">(
    "All"
  );
  const [statusFilter, setStatusFilter] = useState<
    "All" | DoctorAppointmentStatus
  >("All");
  const [selectedAppointment, setSelectedAppointment] =
    useState<DoctorAppointmentRecord | null>(null);
  const [rescheduleTarget, setRescheduleTarget] =
    useState<DoctorAppointmentRecord | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const summary = useMemo(() => {
    const today = appointments.filter((a) => a.bucket === "Today").length;
    const upcoming = appointments.filter((a) => a.bucket === "Upcoming").length;
    const pending = appointments.filter((a) => a.status === "Pending").length;
    const completed = appointments.filter(
      (a) => a.status === "Completed"
    ).length;
    return { today, upcoming, pending, completed };
  }, [appointments]);

  const updateAppointmentStatus = (
    id: string,
    nextStatus: DoctorAppointmentStatus,
    message: string
  ) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, status: nextStatus } : apt))
    );
    setFeedback(message);
  };

  const openRescheduleModal = (apt: DoctorAppointmentRecord) => {
    setRescheduleTarget(apt);
    setRescheduleDate(apt.date);
    setRescheduleTime(apt.time);
  };

  const handleConfirmReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleDate.trim() || !rescheduleTime.trim()) {
      return;
    }

    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === rescheduleTarget.id
          ? {
              ...apt,
              date: rescheduleDate.trim(),
              time: rescheduleTime.trim(),
              status: "Confirmed",
              bucket: "Upcoming",
            }
          : apt
      )
    );
    setFeedback(
      `Rescheduled ${rescheduleTarget.patientName} to ${rescheduleDate} at ${rescheduleTime}.`
    );
    setRescheduleTarget(null);
  };

  return (
    <DoctorWorkspaceShell
      user={user}
      heroHeading="Appointments & Consultation Schedule"
      heroSubtitle="Manage today's consultations, upcoming requests, rescheduling, and patient visit details."
      heroStatus={`${summary.pending} pending appointment requests awaiting action`}
      searchPlaceholder="Search appointment ID, patient name, or Patient ID..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = appointments.filter((apt) => {
          const matchesBucket =
            bucketFilter === "All" || apt.bucket === bucketFilter;
          const matchesStatus =
            statusFilter === "All" || apt.status === statusFilter;
          const matchesQuery =
            !q ||
            apt.patientName.toLowerCase().includes(q) ||
            apt.patientId.toLowerCase().includes(q) ||
            apt.id.toLowerCase().includes(q) ||
            apt.reason.toLowerCase().includes(q);
          return matchesBucket && matchesStatus && matchesQuery;
        });

        return (
          <>
            <div className={`${styles.grid4} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Today's Schedule"
                value={summary.today}
                subtitle="Consultations for today"
                icon={<CalendarIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title="Upcoming Visits"
                value={summary.upcoming}
                subtitle="Scheduled future slots"
                icon={<PatientsGroupIcon width={22} height={22} />}
                tone="purple"
              />
              <DashboardStatCard
                title="Pending Requests"
                value={summary.pending}
                subtitle="Awaiting confirmation"
                icon={<ClockIcon width={22} height={22} />}
                tone="amber"
              />
              <DashboardStatCard
                title="Completed"
                value={summary.completed}
                subtitle="Finished consultations"
                icon={<ShieldCheckSolidIcon width={22} height={22} />}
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
              title="Consultation Schedule"
              subtitle="Accept or reject pending requests, reschedule slots, mark completed, or inspect patient details."
              headerRight={
                <div className={styles.filterGroup}>
                  <div className={styles.filterPills}>
                    {(["All", "Today", "Upcoming"] as const).map((bucket) => (
                      <button
                        key={bucket}
                        type="button"
                        className={`${styles.filterPill} ${
                          bucketFilter === bucket ? styles.filterPillActive : ""
                        }`}
                        onClick={() => setBucketFilter(bucket)}
                      >
                        {bucket}
                      </button>
                    ))}
                  </div>

                  <select
                    aria-label="Filter appointments by status"
                    className={styles.filterSelect}
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
                        e.target.value as "All" | DoctorAppointmentStatus
                      )
                    }
                  >
                    <option value="All">All Statuses</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              }
            >
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Date & Time</th>
                      <th>Type & Reason</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={5}>
                          <div className={styles.emptyState}>
                            No appointments match the active search or filters.
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filtered.map((apt) => (
                        <tr key={apt.id}>
                          <td>
                            <div className={styles.listPrimary}>
                              {apt.patientName}
                            </div>
                            <div className={styles.listSecondary}>
                              {apt.patientId} · {apt.patientAge} yrs ·{" "}
                              {apt.patientGender}
                            </div>
                          </td>
                          <td>
                            <div className={styles.listPrimary}>{apt.date}</div>
                            <div className={styles.listSecondary}>
                              {apt.time} ({apt.bucket})
                            </div>
                          </td>
                          <td>
                            <div className={styles.listPrimary}>
                              {apt.visitType}
                            </div>
                            <div className={styles.listSecondary}>{apt.reason}</div>
                          </td>
                          <td>
                            <span
                              className={`${styles.badge} ${
                                STATUS_BADGE_MAP[apt.status]
                              }`}
                            >
                              {apt.status}
                            </span>
                          </td>
                          <td>
                            <div className={styles.actionRowCompact}>
                              <button
                                type="button"
                                className={styles.tableActionBtn}
                                onClick={() => setSelectedAppointment(apt)}
                              >
                                Details
                              </button>

                              {apt.status === "Pending" && (
                                <>
                                  <button
                                    type="button"
                                    className={styles.tableSuccessBtn}
                                    onClick={() =>
                                      updateAppointmentStatus(
                                        apt.id,
                                        "Confirmed",
                                        `Accepted appointment for ${apt.patientName}.`
                                      )
                                    }
                                  >
                                    Accept
                                  </button>
                                  <button
                                    type="button"
                                    className={styles.tableDangerBtn}
                                    onClick={() =>
                                      updateAppointmentStatus(
                                        apt.id,
                                        "Cancelled",
                                        `Rejected appointment request for ${apt.patientName}.`
                                      )
                                    }
                                  >
                                    Reject
                                  </button>
                                </>
                              )}

                              {apt.status === "Confirmed" && (
                                <>
                                  <button
                                    type="button"
                                    className={styles.tablePrimaryBtn}
                                    onClick={() =>
                                      updateAppointmentStatus(
                                        apt.id,
                                        "Completed",
                                        `Marked consultation with ${apt.patientName} as Completed.`
                                      )
                                    }
                                  >
                                    Complete
                                  </button>
                                  <button
                                    type="button"
                                    className={styles.tableSecondaryBtn}
                                    onClick={() => openRescheduleModal(apt)}
                                  >
                                    Reschedule
                                  </button>
                                  <button
                                    type="button"
                                    className={styles.tableDangerBtn}
                                    onClick={() =>
                                      updateAppointmentStatus(
                                        apt.id,
                                        "Cancelled",
                                        `Cancelled appointment for ${apt.patientName}.`
                                      )
                                    }
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </DashboardSection>

            {selectedAppointment && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label="Appointment Patient Details"
                onClick={() => setSelectedAppointment(null)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <div>
                      <h3 className={styles.modalTitle}>
                        {selectedAppointment.patientName} (
                        {selectedAppointment.patientId})
                      </h3>
                      <p className={styles.sectionSubtitle}>
                        {selectedAppointment.id} ·{" "}
                        {selectedAppointment.visitType}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close appointment details"
                      onClick={() => setSelectedAppointment(null)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <div className={styles.infoGrid2}>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Date & Time</div>
                      <div className={styles.infoTileValue}>
                        {selectedAppointment.date} · {selectedAppointment.time}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Status</div>
                      <div className={styles.infoTileValue}>
                        {selectedAppointment.status}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Patient Info</div>
                      <div className={styles.infoTileValue}>
                        {selectedAppointment.patientAge} yrs ·{" "}
                        {selectedAppointment.patientGender}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Contact Number</div>
                      <div className={styles.infoTileValue}>
                        {selectedAppointment.contactNumber}
                      </div>
                    </div>
                  </div>

                  <div className={styles.subMutedBox}>
                    <div className={styles.infoTileLabel}>Visit Reason</div>
                    <div className={styles.infoTileValue}>
                      {selectedAppointment.reason}
                    </div>
                    <div className={styles.listSecondary} style={{ marginTop: 6 }}>
                      Notes: {selectedAppointment.notes}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {rescheduleTarget && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label="Reschedule Appointment"
                onClick={() => setRescheduleTarget(null)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <h3 className={styles.modalTitle}>
                      Reschedule {rescheduleTarget.patientName}
                    </h3>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close reschedule modal"
                      onClick={() => setRescheduleTarget(null)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <form
                    onSubmit={handleConfirmReschedule}
                    className={styles.listStack}
                  >
                    <div className={styles.formGrid2}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>New Date</label>
                        <input
                          type="date"
                          className={styles.formInput}
                          value={rescheduleDate}
                          onChange={(e) => setRescheduleDate(e.target.value)}
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>New Time Slot</label>
                        <input
                          className={styles.formInput}
                          placeholder="e.g. 11:30 AM"
                          value={rescheduleTime}
                          onChange={(e) => setRescheduleTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className={styles.formActions}>
                      <button
                        type="button"
                        className={styles.secondaryActionBtn}
                        onClick={() => setRescheduleTarget(null)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className={styles.primaryActionBtn}>
                        Confirm Reschedule
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        );
      }}
    </DoctorWorkspaceShell>
  );
}
