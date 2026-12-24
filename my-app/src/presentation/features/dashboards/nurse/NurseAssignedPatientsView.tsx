"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  INITIAL_NURSE_ASSIGNED_PATIENTS,
  NurseAssignedPatient,
  NursePatientHealthStatus,
} from "@/lib/mock/nurseWorkspaceMockData";
import {
  BedIcon,
  CloseXIcon,
  PatientsGroupIcon,
  PulseMiniIcon,
  StethoscopeIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { NurseWorkspaceShell } from "@/presentation/features/dashboards/nurse/NurseWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface NurseAssignedPatientsViewProps {
  user: AuthenticatedUserProfile;
}

const STATUS_BADGE_MAP: Record<NursePatientHealthStatus, string> = {
  Critical: styles.badgeRed,
  Monitoring: styles.badgeAmber,
  Stable: styles.badgeGreen,
};

export function NurseAssignedPatientsView({
  user,
}: NurseAssignedPatientsViewProps) {
  const [statusFilter, setStatusFilter] = useState<
    "All" | NursePatientHealthStatus
  >("All");
  const [selectedPatient, setSelectedPatient] =
    useState<NurseAssignedPatient | null>(null);

  useEffect(() => {
    if (!selectedPatient) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedPatient(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedPatient]);

  const summary = useMemo(() => {
    const total = INITIAL_NURSE_ASSIGNED_PATIENTS.length;
    const critical = INITIAL_NURSE_ASSIGNED_PATIENTS.filter(
      (p) => p.status === "Critical"
    ).length;
    const monitoring = INITIAL_NURSE_ASSIGNED_PATIENTS.filter(
      (p) => p.status === "Monitoring"
    ).length;
    const stable = INITIAL_NURSE_ASSIGNED_PATIENTS.filter(
      (p) => p.status === "Stable"
    ).length;
    return { total, critical, monitoring, stable };
  }, []);

  return (
    <NurseWorkspaceShell
      user={user}
      heroHeading="Assigned Patients"
      heroSubtitle="Monitor assigned ward patients, room assignments, care plans, and latest vital signs."
      heroStatus={`${summary.total} patients under your ward shift`}
      searchPlaceholder="Search assigned patient by name, Patient ID, doctor, or room..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = INITIAL_NURSE_ASSIGNED_PATIENTS.filter((p) => {
          const matchesStatus =
            statusFilter === "All" || p.status === statusFilter;
          const matchesQuery =
            !q ||
            p.fullName.toLowerCase().includes(q) ||
            p.patientId.toLowerCase().includes(q) ||
            p.doctorName.toLowerCase().includes(q) ||
            p.roomBed.toLowerCase().includes(q) ||
            p.department.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        });

        return (
          <>
            <div className={`${styles.grid4} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Assigned Patients"
                value={summary.total}
                subtitle="Active shift roster"
                icon={<PatientsGroupIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title="Critical Care"
                value={summary.critical}
                subtitle="High-frequency checks"
                icon={<PulseMiniIcon width={22} height={22} />}
                tone="red"
              />
              <DashboardStatCard
                title="Monitoring"
                value={summary.monitoring}
                subtitle="Observation wards"
                icon={<BedIcon width={22} height={22} />}
                tone="amber"
              />
              <DashboardStatCard
                title="Stable"
                value={summary.stable}
                subtitle="Routine care"
                icon={<StethoscopeIcon width={22} height={22} />}
                tone="green"
              />
            </div>

            <DashboardSection
              title="Ward Patient Roster"
              subtitle="Click View Details to inspect medical history, allergies, diagnosis, treatment plan, and vitals."
              headerRight={
                <select
                  aria-label="Filter assigned patients by health status"
                  className={styles.filterSelect}
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(
                      e.target.value as "All" | NursePatientHealthStatus
                    )
                  }
                >
                  <option value="All">All Health Statuses</option>
                  <option value="Critical">Critical</option>
                  <option value="Monitoring">Monitoring</option>
                  <option value="Stable">Stable</option>
                </select>
              }
            >
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Patient ID</th>
                      <th>Patient Name</th>
                      <th>Age / Gender</th>
                      <th>Contact</th>
                      <th>Department & Doctor</th>
                      <th>Room / Bed</th>
                      <th>Admission</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={9}>
                          <div className={styles.emptyState}>
                            No assigned patients match the active search or filter.
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filtered.map((patient) => (
                        <tr key={patient.patientId}>
                          <td>
                            <strong>{patient.patientId}</strong>
                          </td>
                          <td>{patient.fullName}</td>
                          <td>
                            {patient.age} yrs · {patient.gender}
                          </td>
                          <td>{patient.contactNumber}</td>
                          <td>
                            <div className={styles.listPrimary}>
                              {patient.department}
                            </div>
                            <div className={styles.listSecondary}>
                              {patient.doctorName}
                            </div>
                          </td>
                          <td>{patient.roomBed}</td>
                          <td>{patient.admissionDate}</td>
                          <td>
                            <span
                              className={`${styles.badge} ${
                                STATUS_BADGE_MAP[patient.status]
                              }`}
                            >
                              {patient.status}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              type="button"
                              className={styles.tableActionBtn}
                              onClick={() => setSelectedPatient(patient)}
                            >
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </DashboardSection>

            {selectedPatient &&
              typeof document !== "undefined" &&
              createPortal(
                <div
                  className={styles.modalBackdrop}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Assigned Patient Details"
                  onClick={() => setSelectedPatient(null)}
                >
                  <div
                    className={styles.modalPanelWide}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className={styles.modalHeaderSticky}>
                      <div>
                        <h3 className={styles.modalTitle}>
                          {selectedPatient.fullName} ({selectedPatient.patientId})
                        </h3>
                        <p className={styles.sectionSubtitle}>
                          {selectedPatient.roomBed} · {selectedPatient.department} ·{" "}
                          {selectedPatient.doctorName}
                        </p>
                      </div>
                      <button
                        type="button"
                        className={styles.modalCloseBtn}
                        aria-label="Close patient details"
                        onClick={() => setSelectedPatient(null)}
                      >
                        <CloseXIcon width={16} height={16} />
                      </button>
                    </div>

                    <div className={styles.modalScrollBody}>
                      <div className={styles.infoGrid2}>
                        <div className={styles.infoTile}>
                          <div className={styles.infoTileLabel}>Age & Gender</div>
                          <div className={styles.infoTileValue}>
                            {selectedPatient.age} yrs · {selectedPatient.gender}
                          </div>
                        </div>
                        <div className={styles.infoTile}>
                          <div className={styles.infoTileLabel}>Contact Number</div>
                          <div className={styles.infoTileValue}>
                            {selectedPatient.contactNumber}
                          </div>
                        </div>
                        <div className={styles.infoTile}>
                          <div className={styles.infoTileLabel}>Room & Bed</div>
                          <div className={styles.infoTileValue}>
                            {selectedPatient.roomBed}
                          </div>
                        </div>
                        <div className={styles.infoTile}>
                          <div className={styles.infoTileLabel}>
                            Doctor & Department
                          </div>
                          <div className={styles.infoTileValue}>
                            {selectedPatient.doctorName} ·{" "}
                            {selectedPatient.department}
                          </div>
                        </div>
                        <div className={styles.infoTile}>
                          <div className={styles.infoTileLabel}>Admission Date</div>
                          <div className={styles.infoTileValue}>
                            {selectedPatient.admissionDate}
                          </div>
                        </div>
                        <div className={styles.infoTile}>
                          <div className={styles.infoTileLabel}>Health Status</div>
                          <div className={styles.infoTileValue}>
                            <span
                              className={`${styles.badge} ${
                                STATUS_BADGE_MAP[selectedPatient.status]
                              }`}
                            >
                              {selectedPatient.status}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className={styles.subMutedBox}>
                        <div
                          className={styles.infoTileLabel}
                          style={{ marginBottom: 8 }}
                        >
                          Latest Vitals ({selectedPatient.latestVitals.recordedAt})
                        </div>
                        <div className={styles.infoGrid2}>
                          <div className={styles.listSecondary}>
                            BP:{" "}
                            <strong>
                              {selectedPatient.latestVitals.bloodPressure}
                            </strong>
                          </div>
                          <div className={styles.listSecondary}>
                            Temp:{" "}
                            <strong>
                              {selectedPatient.latestVitals.temperature}
                            </strong>
                          </div>
                          <div className={styles.listSecondary}>
                            Pulse:{" "}
                            <strong>{selectedPatient.latestVitals.pulse}</strong>
                          </div>
                          <div className={styles.listSecondary}>
                            SpO2:{" "}
                            <strong>
                              {selectedPatient.latestVitals.oxygenLevel}
                            </strong>
                          </div>
                        </div>
                      </div>

                      <div className={styles.infoGrid2}>
                        <div className={styles.subMutedBox}>
                          <div
                            className={styles.infoTileLabel}
                            style={{ marginBottom: 8 }}
                          >
                            Allergies
                          </div>
                          <div className={styles.chipList}>
                            {selectedPatient.allergies.map((a) => (
                              <span
                                key={a}
                                className={`${styles.chipItem} ${
                                  a !== "None known" ? styles.chipDanger : ""
                                }`}
                              >
                                {a}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className={styles.subMutedBox}>
                          <div
                            className={styles.infoTileLabel}
                            style={{ marginBottom: 8 }}
                          >
                            Existing Conditions
                          </div>
                          <div className={styles.chipList}>
                            {selectedPatient.existingConditions.map((c) => (
                              <span key={c} className={styles.chipItem}>
                                {c}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className={styles.subMutedBox}>
                        <div className={styles.infoTileLabel}>
                          Diagnosis & Treatment Plan
                        </div>
                        <div className={styles.listPrimary} style={{ marginTop: 6 }}>
                          {selectedPatient.currentDiagnosis}
                        </div>
                        <div className={styles.listSecondary} style={{ marginTop: 6 }}>
                          {selectedPatient.treatmentPlan}
                        </div>
                      </div>

                      <div>
                        <div
                          className={styles.infoTileLabel}
                          style={{ marginBottom: 8 }}
                        >
                          Medical History
                        </div>
                        <div className={styles.listStack}>
                          {selectedPatient.medicalHistory.map((item, idx) => (
                            <div key={idx} className={styles.subMutedBox}>
                              <div className={styles.listSecondary}>{item}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>,
                document.body
              )}
          </>
        );
      }}
    </NurseWorkspaceShell>
  );
}
