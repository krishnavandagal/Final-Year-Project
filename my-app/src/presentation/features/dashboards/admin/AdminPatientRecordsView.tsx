"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  AdminPatientRecord,
  AdminPatientStatus,
  INITIAL_ADMIN_PATIENT_RECORDS,
} from "@/lib/mock/adminManagementMockData";
import {
  BedIcon,
  ClockIcon,
  CloseXIcon,
  DocumentRecordsIcon,
  PatientsGroupIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { AdminWorkspaceShell } from "@/presentation/features/dashboards/admin/AdminWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface AdminPatientRecordsViewProps {
  user: AuthenticatedUserProfile;
}

const STATUS_BADGE_MAP: Record<AdminPatientStatus, string> = {
  Admitted: styles.badgeBlue,
  Discharged: styles.badgeGreen,
  "Under Observation": styles.badgeAmber,
};

export function AdminPatientRecordsView({ user }: AdminPatientRecordsViewProps) {
  const [departmentFilter, setDepartmentFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | AdminPatientStatus>("All");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [selectedPatient, setSelectedPatient] =
    useState<AdminPatientRecord | null>(null);

  const departments = useMemo(
    () =>
      Array.from(
        new Set(INITIAL_ADMIN_PATIENT_RECORDS.map((p) => p.assignedDepartment))
      ),
    []
  );

  const counts = useMemo(() => {
    const total = INITIAL_ADMIN_PATIENT_RECORDS.length;
    const admitted = INITIAL_ADMIN_PATIENT_RECORDS.filter(
      (p) => p.status === "Admitted"
    ).length;
    const discharged = INITIAL_ADMIN_PATIENT_RECORDS.filter(
      (p) => p.status === "Discharged"
    ).length;
    const observation = INITIAL_ADMIN_PATIENT_RECORDS.filter(
      (p) => p.status === "Under Observation"
    ).length;
    return { total, admitted, discharged, observation };
  }, []);

  return (
    <AdminWorkspaceShell
      user={user}
      heroHeading="Patient Records"
      heroSubtitle="Administrative overview of registered, admitted, and discharged hospital patients."
      heroStatus="Administrative read-only directory"
      searchPlaceholder="Search patient ID, name, department, or blood group..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filteredPatients = INITIAL_ADMIN_PATIENT_RECORDS.filter((patient) => {
          const matchesDept =
            departmentFilter === "All" ||
            patient.assignedDepartment === departmentFilter;
          const matchesStatus =
            statusFilter === "All" || patient.status === statusFilter;
          const matchesDate =
            !dateFilter || patient.admissionDate === dateFilter;
          const matchesQuery =
            !q ||
            patient.patientId.toLowerCase().includes(q) ||
            patient.fullName.toLowerCase().includes(q) ||
            patient.assignedDepartment.toLowerCase().includes(q) ||
            patient.bloodGroup.toLowerCase().includes(q) ||
            patient.contactNumber.toLowerCase().includes(q);
          return matchesDept && matchesStatus && matchesDate && matchesQuery;
        });

        return (
          <>
            <div className={`${styles.grid4} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Total Registered"
                value={counts.total}
                subtitle="Active patient directory"
                icon={<PatientsGroupIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title="Admitted Patients"
                value={counts.admitted}
                subtitle="Currently in inpatient care"
                icon={<BedIcon width={22} height={22} />}
                tone="purple"
              />
              <DashboardStatCard
                title="Discharged Patients"
                value={counts.discharged}
                subtitle="Completed hospital stay"
                icon={<DocumentRecordsIcon width={22} height={22} />}
                tone="green"
              />
              <DashboardStatCard
                title="Under Observation"
                value={counts.observation}
                subtitle="Monitored observation wards"
                icon={<ClockIcon width={22} height={22} />}
                tone="amber"
              />
            </div>

            <DashboardSection
              title="Registered Patients Directory"
              subtitle="Administrative overview only — clinical diagnosis and treatment notes are restricted to attending clinicians."
              headerRight={
                <div className={styles.filterGroup}>
                  <select
                    aria-label="Filter by department"
                    className={styles.filterSelect}
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                  >
                    <option value="All">All Departments</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by patient status"
                    className={styles.filterSelect}
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as "All" | AdminPatientStatus)
                    }
                  >
                    <option value="All">All Statuses</option>
                    <option value="Admitted">Admitted</option>
                    <option value="Under Observation">Under Observation</option>
                    <option value="Discharged">Discharged</option>
                  </select>

                  <input
                    aria-label="Filter by admission date"
                    type="date"
                    className={styles.filterSelect}
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                  />

                  {(departmentFilter !== "All" ||
                    statusFilter !== "All" ||
                    dateFilter) && (
                    <button
                      type="button"
                      className={styles.secondaryActionBtn}
                      onClick={() => {
                        setDepartmentFilter("All");
                        setStatusFilter("All");
                        setDateFilter("");
                      }}
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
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
                      <th>Blood</th>
                      <th>Department</th>
                      <th>Admission / Discharge</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPatients.length === 0 ? (
                      <tr>
                        <td colSpan={9}>
                          <div className={styles.emptyState}>
                            No patient records match the active search or filters.
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredPatients.map((patient) => (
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
                            <span className={`${styles.badge} ${styles.badgePurple}`}>
                              {patient.bloodGroup}
                            </span>
                          </td>
                          <td>{patient.assignedDepartment}</td>
                          <td>
                            <div className={styles.listPrimary}>{patient.admissionDate}</div>
                            <div className={styles.listSecondary}>
                              {patient.dischargeDate
                                ? `Discharged: ${patient.dischargeDate}`
                                : "Active Stay"}
                            </div>
                          </td>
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
                              View Info
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </DashboardSection>

            {selectedPatient && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label="Patient Administrative Summary"
                onClick={() => setSelectedPatient(null)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <div>
                      <h3 className={styles.modalTitle}>
                        {selectedPatient.fullName} ({selectedPatient.patientId})
                      </h3>
                      <p className={styles.sectionSubtitle}>
                        Administrative Registration Summary
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close patient summary"
                      onClick={() => setSelectedPatient(null)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <div className={styles.infoGrid2}>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Age & Gender</div>
                      <div className={styles.infoTileValue}>
                        {selectedPatient.age} years · {selectedPatient.gender}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Blood Group</div>
                      <div className={styles.infoTileValue}>
                        {selectedPatient.bloodGroup}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Contact Number</div>
                      <div className={styles.infoTileValue}>
                        {selectedPatient.contactNumber}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Email</div>
                      <div className={styles.infoTileValue}>
                        {selectedPatient.email}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Assigned Department</div>
                      <div className={styles.infoTileValue}>
                        {selectedPatient.assignedDepartment}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Ward / Location</div>
                      <div className={styles.infoTileValue}>
                        {selectedPatient.wardRoom}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Admission Date</div>
                      <div className={styles.infoTileValue}>
                        {selectedPatient.admissionDate}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Discharge Date</div>
                      <div className={styles.infoTileValue}>
                        {selectedPatient.dischargeDate ?? "Currently Active"}
                      </div>
                    </div>
                  </div>

                  <div className={styles.subMutedBox}>
                    <div className={styles.infoTileLabel}>Emergency Contact</div>
                    <div className={styles.infoTileValue}>
                      {selectedPatient.emergencyContact}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        );
      }}
    </AdminWorkspaceShell>
  );
}
