"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  INITIAL_NURSE_MEDICATIONS,
  MedicationAdminStatus,
  NurseMedicationRecord,
} from "@/lib/mock/nurseWorkspaceMockData";
import {
  ClockIcon,
  CloseXIcon,
  PillIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { ShieldCheckSolidIcon } from "@/presentation/components/icons/MediEdgeIcons";
import { NurseWorkspaceShell } from "@/presentation/features/dashboards/nurse/NurseWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface NurseMedicationScheduleViewProps {
  user: AuthenticatedUserProfile;
}

const MED_STATUS_BADGE_MAP: Record<MedicationAdminStatus, string> = {
  Upcoming: styles.badgeBlue,
  Due: styles.badgeAmber,
  Administered: styles.badgeGreen,
  Missed: styles.badgeRed,
};

export function NurseMedicationScheduleView({
  user,
}: NurseMedicationScheduleViewProps) {
  const [medications, setMedications] = useState<NurseMedicationRecord[]>(
    INITIAL_NURSE_MEDICATIONS
  );
  const [statusFilter, setStatusFilter] = useState<
    "All" | MedicationAdminStatus
  >("All");
  const [confirmTarget, setConfirmTarget] =
    useState<NurseMedicationRecord | null>(null);
  const [detailTarget, setDetailTarget] =
    useState<NurseMedicationRecord | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const summary = useMemo(() => {
    const due = medications.filter((m) => m.status === "Due").length;
    const upcoming = medications.filter((m) => m.status === "Upcoming").length;
    const administered = medications.filter(
      (m) => m.status === "Administered"
    ).length;
    const missed = medications.filter((m) => m.status === "Missed").length;
    return { due, upcoming, administered, missed };
  }, [medications]);

  const handleConfirmAdministration = () => {
    if (!confirmTarget) return;
    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setMedications((prev) =>
      prev.map((m) =>
        m.id === confirmTarget.id
          ? {
              ...m,
              status: "Administered",
              administeredAt: `Today ${timestamp}`,
              administeredBy: user.fullName,
            }
          : m
      )
    );
    setFeedback(
      `Recorded administration of ${confirmTarget.medicationName} (${confirmTarget.dosage}) for ${confirmTarget.patientName}.`
    );
    setConfirmTarget(null);
  };

  return (
    <NurseWorkspaceShell
      user={user}
      heroHeading="Medication Schedule"
      heroSubtitle="Monitor patient medication timings, prescribing doctors, instructions, and administration logs."
      heroStatus={`${summary.due} medications due now · ${summary.upcoming} upcoming`}
      searchPlaceholder="Search patient name, Patient ID, medication, or doctor..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = medications.filter((m) => {
          const matchesStatus =
            statusFilter === "All" || m.status === statusFilter;
          const matchesQuery =
            !q ||
            m.patientName.toLowerCase().includes(q) ||
            m.patientId.toLowerCase().includes(q) ||
            m.medicationName.toLowerCase().includes(q) ||
            m.prescribingDoctor.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        });

        return (
          <>
            <div className={`${styles.grid4} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Due Now"
                value={summary.due}
                subtitle="Ready for administration"
                icon={<PillIcon width={22} height={22} />}
                tone="amber"
              />
              <DashboardStatCard
                title="Upcoming"
                value={summary.upcoming}
                subtitle="Scheduled later today"
                icon={<ClockIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title="Administered"
                value={summary.administered}
                subtitle="Completed doses"
                icon={<ShieldCheckSolidIcon width={22} height={22} />}
                tone="green"
              />
              <DashboardStatCard
                title="Missed / Held"
                value={summary.missed}
                subtitle="Requires follow-up"
                icon={<PillIcon width={22} height={22} />}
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
              title="Patient Medication Schedule"
              subtitle="Verify dosage and instructions before confirming medication administration."
              headerRight={
                <select
                  aria-label="Filter medications by status"
                  className={styles.filterSelect}
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(
                      e.target.value as "All" | MedicationAdminStatus
                    )
                  }
                >
                  <option value="All">All Statuses</option>
                  <option value="Due">Due</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Administered">Administered</option>
                  <option value="Missed">Missed</option>
                </select>
              }
            >
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Medication & Dosage</th>
                      <th>Time & Frequency</th>
                      <th>Duration</th>
                      <th>Prescribing Doctor</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={7}>
                          <div className={styles.emptyState}>
                            No medication records match the active filters.
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filtered.map((med) => (
                        <tr key={med.id}>
                          <td>
                            <div className={styles.listPrimary}>
                              {med.patientName}
                            </div>
                            <div className={styles.listSecondary}>
                              {med.patientId}
                            </div>
                          </td>
                          <td>
                            <div className={styles.listPrimary}>
                              {med.medicationName}
                            </div>
                            <div className={styles.listSecondary}>
                              Dosage: {med.dosage}
                            </div>
                          </td>
                          <td>
                            <div className={styles.listPrimary}>
                              {med.administrationTime}
                            </div>
                            <div className={styles.listSecondary}>
                              {med.frequency}
                            </div>
                          </td>
                          <td>{med.duration}</td>
                          <td>{med.prescribingDoctor}</td>
                          <td>
                            <span
                              className={`${styles.badge} ${
                                MED_STATUS_BADGE_MAP[med.status]
                              }`}
                            >
                              {med.status}
                            </span>
                            {med.administeredAt && (
                              <div className={styles.listSecondary}>
                                {med.administeredAt}
                              </div>
                            )}
                          </td>
                          <td>
                            <div className={styles.actionRowCompact}>
                              <button
                                type="button"
                                className={styles.tableSecondaryBtn}
                                onClick={() => setDetailTarget(med)}
                              >
                                Instructions
                              </button>
                              {(med.status === "Due" ||
                                med.status === "Upcoming" ||
                                med.status === "Missed") && (
                                <button
                                  type="button"
                                  className={styles.tableActionBtn}
                                  onClick={() => setConfirmTarget(med)}
                                >
                                  Administer
                                </button>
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

            {confirmTarget && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label="Confirm Medication Administration"
                onClick={() => setConfirmTarget(null)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <h3 className={styles.modalTitle}>
                      Confirm Medication Administration
                    </h3>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close confirmation modal"
                      onClick={() => setConfirmTarget(null)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <div className={styles.subMutedBox}>
                    <div className={styles.listPrimary}>
                      {confirmTarget.patientName} ({confirmTarget.patientId})
                    </div>
                    <div className={styles.listSecondary} style={{ marginTop: 4 }}>
                      Medication: <strong>{confirmTarget.medicationName}</strong> ·{" "}
                      {confirmTarget.dosage} ({confirmTarget.frequency})
                    </div>
                    <div className={styles.listSecondary} style={{ marginTop: 4 }}>
                      Instructions: {confirmTarget.instructions}
                    </div>
                  </div>

                  <div className={styles.formActions}>
                    <button
                      type="button"
                      className={styles.secondaryActionBtn}
                      onClick={() => setConfirmTarget(null)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className={styles.primaryActionBtn}
                      onClick={handleConfirmAdministration}
                    >
                      Confirm & Record Dose
                    </button>
                  </div>
                </div>
              </div>
            )}

            {detailTarget && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label="Medication Instructions"
                onClick={() => setDetailTarget(null)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <div>
                      <h3 className={styles.modalTitle}>
                        {detailTarget.medicationName} ({detailTarget.dosage})
                      </h3>
                      <p className={styles.sectionSubtitle}>
                        {detailTarget.patientName} ({detailTarget.patientId}) ·{" "}
                        {detailTarget.prescribingDoctor}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close medication instructions"
                      onClick={() => setDetailTarget(null)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <div className={styles.subMutedBox}>
                    <div className={styles.infoTileLabel}>Nursing Instructions</div>
                    <div className={styles.listPrimary} style={{ marginTop: 6 }}>
                      {detailTarget.instructions}
                    </div>
                  </div>

                  {detailTarget.administeredAt && (
                    <div className={styles.subMutedBox}>
                      <div className={styles.infoTileLabel}>
                        Administration Log
                      </div>
                      <div className={styles.listSecondary} style={{ marginTop: 4 }}>
                        Recorded at {detailTarget.administeredAt} by{" "}
                        {detailTarget.administeredBy ?? user.fullName}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        );
      }}
    </NurseWorkspaceShell>
  );
}
