"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  INITIAL_DOCTOR_ASSIGNED_PATIENTS,
  PatientClinicalStatus,
} from "@/lib/mock/doctorWorkspaceMockData";
import {
  ClockIcon,
  DocumentRecordsIcon,
  PatientsGroupIcon,
  StethoscopeIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { DoctorWorkspaceShell } from "@/presentation/features/dashboards/doctor/DoctorWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface DoctorMyPatientsViewProps {
  user: AuthenticatedUserProfile;
}

const PATIENTS_PER_PAGE = 5;

const STATUS_BADGE_MAP: Record<PatientClinicalStatus, string> = {
  Stable: styles.badgeGreen,
  Monitoring: styles.badgeAmber,
  Critical: styles.badgeRed,
  "Follow-Up": styles.badgeBlue,
};

export function DoctorMyPatientsView({ user }: DoctorMyPatientsViewProps) {
  const [statusFilter, setStatusFilter] = useState<"All" | PatientClinicalStatus>(
    "All"
  );
  const [currentPage, setCurrentPage] = useState(1);

  const counts = useMemo(() => {
    const total = INITIAL_DOCTOR_ASSIGNED_PATIENTS.length;
    const critical = INITIAL_DOCTOR_ASSIGNED_PATIENTS.filter(
      (p) => p.status === "Critical"
    ).length;
    const monitoring = INITIAL_DOCTOR_ASSIGNED_PATIENTS.filter(
      (p) => p.status === "Monitoring"
    ).length;
    const stable = INITIAL_DOCTOR_ASSIGNED_PATIENTS.filter(
      (p) => p.status === "Stable" || p.status === "Follow-Up"
    ).length;
    return { total, critical, monitoring, stable };
  }, []);

  return (
    <DoctorWorkspaceShell
      user={user}
      heroHeading="My Assigned Patients"
      heroSubtitle="View assigned patient records, medical history, prescriptions, and clinical consultation notes."
      heroStatus={`Showing patients assigned to Dr. ${user.fullName}`}
      searchPlaceholder="Search assigned patient by name or Patient ID..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filteredPatients = INITIAL_DOCTOR_ASSIGNED_PATIENTS.filter(
          (patient) => {
            const matchesStatus =
              statusFilter === "All" || patient.status === statusFilter;
            const matchesQuery =
              !q ||
              patient.fullName.toLowerCase().includes(q) ||
              patient.patientId.toLowerCase().includes(q) ||
              patient.currentDiagnosis.toLowerCase().includes(q);
            return matchesStatus && matchesQuery;
          }
        );

        const totalPages = Math.max(
          1,
          Math.ceil(filteredPatients.length / PATIENTS_PER_PAGE)
        );
        const safePage = Math.min(currentPage, totalPages);
        const startIndex = (safePage - 1) * PATIENTS_PER_PAGE;
        const paginatedPatients = filteredPatients.slice(
          startIndex,
          startIndex + PATIENTS_PER_PAGE
        );

        return (
          <>
            <div className={`${styles.grid4} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Assigned Patients"
                value={counts.total}
                subtitle="Under your direct care"
                icon={<PatientsGroupIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title="Critical Cases"
                value={counts.critical}
                subtitle="Immediate clinical review"
                icon={<StethoscopeIcon width={22} height={22} />}
                tone="red"
              />
              <DashboardStatCard
                title="Active Monitoring"
                value={counts.monitoring}
                subtitle="Inpatient observation"
                icon={<ClockIcon width={22} height={22} />}
                tone="amber"
              />
              <DashboardStatCard
                title="Stable / Follow-Up"
                value={counts.stable}
                subtitle="Routine care schedule"
                icon={<DocumentRecordsIcon width={22} height={22} />}
                tone="green"
              />
            </div>

            <DashboardSection
              title="Assigned Patient Roster"
              subtitle={`Showing ${paginatedPatients.length} of ${filteredPatients.length} assigned patients`}
              headerRight={
                <select
                  aria-label="Filter assigned patients by status"
                  className={styles.filterSelect}
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(
                      e.target.value as "All" | PatientClinicalStatus
                    );
                    setCurrentPage(1);
                  }}
                >
                  <option value="All">All Statuses</option>
                  <option value="Critical">Critical</option>
                  <option value="Monitoring">Monitoring</option>
                  <option value="Stable">Stable</option>
                  <option value="Follow-Up">Follow-Up</option>
                </select>
              }
            >
              <div className={styles.rosterList}>
                {paginatedPatients.length === 0 ? (
                  <div className={styles.emptyState}>
                    No assigned patients match your search or status filter.
                  </div>
                ) : (
                  paginatedPatients.map((patient) => (
                    <div key={patient.patientId} className={styles.rosterCard}>
                      <div className={styles.rosterCardHeader}>
                        <div className={styles.rosterCardNameWrap}>
                          <span className={styles.rosterCardName}>
                            {patient.fullName}
                          </span>
                          <span className={styles.rosterCardId}>
                            ({patient.patientId})
                          </span>
                        </div>
                        <div className={styles.actionRowCompact}>
                          <span
                            className={`${styles.badge} ${
                              STATUS_BADGE_MAP[patient.status]
                            }`}
                          >
                            {patient.status}
                          </span>
                          <Link
                            href={`/dashboard/doctor/my-patients/${encodeURIComponent(
                              patient.patientId
                            )}`}
                            className={styles.tableActionBtn}
                          >
                            View Details
                          </Link>
                        </div>
                      </div>

                      <div className={styles.rosterCardMeta}>
                        {patient.age} yrs · {patient.gender} ·{" "}
                        {patient.department} · {patient.wardBed} · Contact:{" "}
                        {patient.contactNumber}
                      </div>

                      <div className={styles.rosterCardDiagnosis}>
                        Diagnosis: {patient.currentDiagnosis}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {filteredPatients.length > 0 && (
                <div className={styles.paginationRow}>
                  <span className={styles.paginationInfo}>
                    Page {safePage} of {totalPages}
                  </span>
                  <div className={styles.actionRowCompact}>
                    <button
                      type="button"
                      className={styles.secondaryActionBtn}
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      className={styles.primaryActionBtn}
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </DashboardSection>
          </>
        );
      }}
    </DoctorWorkspaceShell>
  );
}
