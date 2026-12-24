"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  INITIAL_RECEPTIONIST_APPOINTMENTS,
  INITIAL_RECEPTIONIST_PATIENTS,
  RECEPTION_DOCTORS_BY_DEPARTMENT,
  ReceptionAppointmentStatus,
  ReceptionistAppointmentRecord,
} from "@/lib/mock/receptionistWorkspaceMockData";
import {
  CalendarIcon,
  ClockIcon,
  CloseXIcon,
  PatientsGroupIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { ReceptionistWorkspaceShell } from "@/presentation/features/dashboards/receptionist/ReceptionistWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface ReceptionistAppointmentsViewProps {
  user: AuthenticatedUserProfile;
}

const DEPARTMENTS = Object.keys(RECEPTION_DOCTORS_BY_DEPARTMENT);

const STATUS_BADGE_MAP: Record<ReceptionAppointmentStatus, string> = {
  Confirmed: styles.badgeBlue,
  Pending: styles.badgeAmber,
  Completed: styles.badgeGreen,
  Cancelled: styles.badgeRed,
};

export function ReceptionistAppointmentsView({
  user,
}: ReceptionistAppointmentsViewProps) {
  const [appointments, setAppointments] = useState<
    ReceptionistAppointmentRecord[]
  >(INITIAL_RECEPTIONIST_APPOINTMENTS);
  const [statusFilter, setStatusFilter] = useState<
    "All" | ReceptionAppointmentStatus
  >("All");
  const [addOpen, setAddOpen] = useState(false);
  const [patientId, setPatientId] = useState(
    INITIAL_RECEPTIONIST_PATIENTS[0]?.patientId ?? "PAT-2501"
  );
  const [department, setDepartment] = useState(DEPARTMENTS[0] ?? "Cardiology");
  const [doctorName, setDoctorName] = useState(
    RECEPTION_DOCTORS_BY_DEPARTMENT[DEPARTMENTS[0] ?? "Cardiology"]?.[0] ?? ""
  );
  const [appointmentDate, setAppointmentDate] = useState("2026-12-23");
  const [appointmentTime, setAppointmentTime] = useState("11:30 AM");
  const [notes, setNotes] = useState("");
  const [rescheduleTarget, setRescheduleTarget] =
    useState<ReceptionistAppointmentRecord | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const summary = useMemo(() => {
    const confirmed = appointments.filter((a) => a.status === "Confirmed").length;
    const pending = appointments.filter((a) => a.status === "Pending").length;
    const completed = appointments.filter((a) => a.status === "Completed").length;
    const cancelled = appointments.filter((a) => a.status === "Cancelled").length;
    return { confirmed, pending, completed, cancelled };
  }, [appointments]);

  const handleDepartmentChange = (nextDept: string) => {
    setDepartment(nextDept);
    const docs = RECEPTION_DOCTORS_BY_DEPARTMENT[nextDept] ?? [];
    setDoctorName(docs[0] ?? "");
  };

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appointmentDate || !appointmentTime.trim() || !doctorName) return;

    const patient = INITIAL_RECEPTIONIST_PATIENTS.find(
      (p) => p.patientId === patientId
    );
    const activeQueueCount = appointments.filter(
      (a) => a.queuePosition !== null
    ).length;

    const created: ReceptionistAppointmentRecord = {
      appointmentId: `APT-${405 + appointments.length}`,
      patientId,
      patientName: patient?.fullName ?? "Walk-in Patient",
      department,
      doctorName,
      appointmentDate,
      appointmentTime: appointmentTime.trim(),
      status: "Confirmed",
      checkInStatus: "Waiting",
      arrivalTime: null,
      queuePosition: activeQueueCount + 1,
      notes: notes.trim() || "Scheduled at reception desk.",
    };

    setAppointments((prev) => [created, ...prev]);
    setNotes("");
    setAddOpen(false);
    setFeedback(
      `Scheduled appointment ${created.appointmentId} for ${created.patientName} with ${created.doctorName}.`
    );
  };

  const handleConfirmReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget || !rescheduleDate || !rescheduleTime.trim()) return;

    setAppointments((prev) =>
      prev.map((a) =>
        a.appointmentId === rescheduleTarget.appointmentId
          ? {
              ...a,
              appointmentDate: rescheduleDate,
              appointmentTime: rescheduleTime.trim(),
              status: "Confirmed",
            }
          : a
      )
    );
    setFeedback(
      `Rescheduled ${rescheduleTarget.appointmentId} to ${rescheduleDate} at ${rescheduleTime.trim()}.`
    );
    setRescheduleTarget(null);
  };

  const handleCancelAppointment = (apt: ReceptionistAppointmentRecord) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.appointmentId === apt.appointmentId
          ? { ...a, status: "Cancelled", queuePosition: null }
          : a
      )
    );
    setFeedback(`Cancelled appointment ${apt.appointmentId} (${apt.patientName}).`);
  };

  return (
    <ReceptionistWorkspaceShell
      user={user}
      heroHeading="Appointment Scheduling"
      heroSubtitle="Schedule doctor consultations, assign departments, and reschedule or cancel bookings."
      heroStatus={`${summary.confirmed} confirmed · ${summary.pending} pending`}
      searchPlaceholder="Search appointment ID, patient name, Patient ID, doctor, or department..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = appointments.filter((a) => {
          const matchesStatus =
            statusFilter === "All" || a.status === statusFilter;
          const matchesQuery =
            !q ||
            a.appointmentId.toLowerCase().includes(q) ||
            a.patientName.toLowerCase().includes(q) ||
            a.patientId.toLowerCase().includes(q) ||
            a.doctorName.toLowerCase().includes(q) ||
            a.department.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        });

        return (
          <>
            <div className={`${styles.grid4} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Confirmed"
                value={summary.confirmed}
                subtitle="Ready for consultation"
                icon={<CalendarIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title="Pending"
                value={summary.pending}
                subtitle="Awaiting confirmation"
                icon={<ClockIcon width={22} height={22} />}
                tone="amber"
              />
              <DashboardStatCard
                title="Completed"
                value={summary.completed}
                subtitle="Finished today"
                icon={<PatientsGroupIcon width={22} height={22} />}
                tone="green"
              />
              <DashboardStatCard
                title="Cancelled"
                value={summary.cancelled}
                subtitle="Cancelled slots"
                icon={<CalendarIcon width={22} height={22} />}
                tone="red"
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
              title="Scheduled Appointments"
              subtitle="Create new appointments or reschedule/cancel existing consultation slots."
              headerRight={
                <div className={styles.filterGroup}>
                  <select
                    aria-label="Filter appointments by status"
                    className={styles.filterSelect}
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
                        e.target.value as "All" | ReceptionAppointmentStatus
                      )
                    }
                  >
                    <option value="All">All Statuses</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                  <button
                    type="button"
                    className={styles.primaryActionBtn}
                    onClick={() => setAddOpen(true)}
                  >
                    + Add Appointment
                  </button>
                </div>
              }
            >
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Appointment ID</th>
                      <th>Patient</th>
                      <th>Department & Doctor</th>
                      <th>Date & Time</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((apt) => (
                      <tr key={apt.appointmentId}>
                        <td>
                          <strong>{apt.appointmentId}</strong>
                        </td>
                        <td>
                          <div className={styles.listPrimary}>
                            {apt.patientName}
                          </div>
                          <div className={styles.listSecondary}>
                            {apt.patientId}
                          </div>
                        </td>
                        <td>
                          <div className={styles.listPrimary}>
                            {apt.department}
                          </div>
                          <div className={styles.listSecondary}>
                            {apt.doctorName}
                          </div>
                        </td>
                        <td>
                          <div className={styles.listPrimary}>
                            {apt.appointmentDate}
                          </div>
                          <div className={styles.listSecondary}>
                            {apt.appointmentTime}
                          </div>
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
                            {apt.status !== "Cancelled" &&
                              apt.status !== "Completed" && (
                                <>
                                  <button
                                    type="button"
                                    className={styles.tableActionBtn}
                                    onClick={() => {
                                      setRescheduleTarget(apt);
                                      setRescheduleDate(apt.appointmentDate);
                                      setRescheduleTime(apt.appointmentTime);
                                    }}
                                  >
                                    Reschedule
                                  </button>
                                  <button
                                    type="button"
                                    className={styles.tableDangerBtn}
                                    onClick={() => handleCancelAppointment(apt)}
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DashboardSection>

            {addOpen && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label="Schedule New Appointment"
                onClick={() => setAddOpen(false)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <h3 className={styles.modalTitle}>Add Appointment</h3>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close add appointment modal"
                      onClick={() => setAddOpen(false)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <form
                    onSubmit={handleCreateAppointment}
                    className={styles.listStack}
                  >
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Registered Patient</label>
                      <select
                        className={styles.formSelect}
                        value={patientId}
                        onChange={(e) => setPatientId(e.target.value)}
                      >
                        {INITIAL_RECEPTIONIST_PATIENTS.map((p) => (
                          <option key={p.patientId} value={p.patientId}>
                            {p.fullName} ({p.patientId})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className={styles.formGrid2}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Department</label>
                        <select
                          className={styles.formSelect}
                          value={department}
                          onChange={(e) => handleDepartmentChange(e.target.value)}
                        >
                          {DEPARTMENTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Available Doctor
                        </label>
                        <select
                          className={styles.formSelect}
                          value={doctorName}
                          onChange={(e) => setDoctorName(e.target.value)}
                        >
                          {(RECEPTION_DOCTORS_BY_DEPARTMENT[department] ?? []).map(
                            (doc) => (
                              <option key={doc} value={doc}>
                                {doc}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </div>

                    <div className={styles.formGrid2}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Appointment Date
                        </label>
                        <input
                          type="date"
                          className={styles.formInput}
                          value={appointmentDate}
                          onChange={(e) => setAppointmentDate(e.target.value)}
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Appointment Time
                        </label>
                        <input
                          className={styles.formInput}
                          placeholder="e.g. 11:30 AM"
                          value={appointmentTime}
                          onChange={(e) => setAppointmentTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Notes</label>
                      <input
                        className={styles.formInput}
                        placeholder="Consultation reason or desk note"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </div>

                    <div className={styles.formActions}>
                      <button
                        type="button"
                        className={styles.secondaryActionBtn}
                        onClick={() => setAddOpen(false)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className={styles.primaryActionBtn}>
                        Schedule Appointment
                      </button>
                    </div>
                  </form>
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
                      Reschedule {rescheduleTarget.appointmentId}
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
                        <label className={styles.formLabel}>New Time</label>
                        <input
                          className={styles.formInput}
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
    </ReceptionistWorkspaceShell>
  );
}
