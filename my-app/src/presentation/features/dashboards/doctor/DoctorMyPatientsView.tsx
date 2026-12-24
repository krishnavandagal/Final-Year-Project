"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  DoctorAssignedPatient,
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

const STATUS_BADGE_MAP: Record<PatientClinicalStatus, string> = {
  Stable: styles.badgeGreen,
  Monitoring: styles.badgeAmber,
  Critical: styles.badgeRed,
  "Follow-Up": styles.badgeBlue,
};

export function DoctorMyPatientsView({ user }: DoctorMyPatientsViewProps) {
  const [patients, setPatients] = useState<DoctorAssignedPatient[]>(
    INITIAL_DOCTOR_ASSIGNED_PATIENTS
  );
  const [statusFilter, setStatusFilter] = useState<"All" | PatientClinicalStatus>(
    "All"
  );
  const [selectedId, setSelectedId] = useState<string>(
    INITIAL_DOCTOR_ASSIGNED_PATIENTS[0]?.patientId ?? ""
  );
  const [diagnosisDraft, setDiagnosisDraft] = useState<string>(
    INITIAL_DOCTOR_ASSIGNED_PATIENTS[0]?.currentDiagnosis ?? ""
  );
  const [treatmentDraft, setTreatmentDraft] = useState<string>(
    INITIAL_DOCTOR_ASSIGNED_PATIENTS[0]?.treatmentPlan ?? ""
  );
  const [noteDraft, setNoteDraft] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.patientId === selectedId) ?? patients[0],
    [patients, selectedId]
  );

  const handleSelectPatient = (patient: DoctorAssignedPatient) => {
    setSelectedId(patient.patientId);
    setDiagnosisDraft(patient.currentDiagnosis);
    setTreatmentDraft(patient.treatmentPlan);
    setNoteDraft("");
    setFeedback(null);
  };

  const handleSaveClinicalPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;
    if (!diagnosisDraft.trim() || !treatmentDraft.trim()) {
      setFeedback("Diagnosis and treatment plan cannot be empty.");
      return;
    }

    setPatients((prev) =>
      prev.map((p) =>
        p.patientId === selectedPatient.patientId
          ? {
              ...p,
              currentDiagnosis: diagnosisDraft.trim(),
              treatmentPlan: treatmentDraft.trim(),
            }
          : p
      )
    );
    setFeedback(
      `Updated diagnosis & treatment plan for ${selectedPatient.fullName}.`
    );
  };

  const handleAddConsultationNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient || !noteDraft.trim()) return;

    const nowLabel = new Date().toLocaleString("en-GB", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
    const authorName = user.fullName.startsWith("Dr.")
      ? user.fullName
      : `Dr. ${user.fullName}`;

    setPatients((prev) =>
      prev.map((p) =>
        p.patientId === selectedPatient.patientId
          ? {
              ...p,
              consultationNotes: [
                {
                  id: `cn-${Date.now()}`,
                  date: nowLabel,
                  author: authorName,
                  summary: noteDraft.trim(),
                },
                ...p.consultationNotes,
              ],
            }
          : p
      )
    );
    setNoteDraft("");
    setFeedback(`Added consultation note for ${selectedPatient.fullName}.`);
  };

  const counts = useMemo(() => {
    const total = patients.length;
    const critical = patients.filter((p) => p.status === "Critical").length;
    const monitoring = patients.filter((p) => p.status === "Monitoring").length;
    const stable = patients.filter(
      (p) => p.status === "Stable" || p.status === "Follow-Up"
    ).length;
    return { total, critical, monitoring, stable };
  }, [patients]);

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
        const filteredPatients = patients.filter((patient) => {
          const matchesStatus =
            statusFilter === "All" || patient.status === statusFilter;
          const matchesQuery =
            !q ||
            patient.fullName.toLowerCase().includes(q) ||
            patient.patientId.toLowerCase().includes(q) ||
            patient.currentDiagnosis.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        });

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

            {feedback && (
              <div
                className={`${styles.feedbackBanner} ${styles.feedbackSuccess}`}
                role="status"
              >
                {feedback}
              </div>
            )}

            <div className={styles.splitWorkspace}>
              {/* Left Column: Assigned Patient List */}
              <DashboardSection
                title="Assigned Patient Roster"
                subtitle="Select a patient to inspect medical history and consultation notes."
                headerRight={
                  <select
                    aria-label="Filter assigned patients by status"
                    className={styles.filterSelect}
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
                        e.target.value as "All" | PatientClinicalStatus
                      )
                    }
                  >
                    <option value="All">All Statuses</option>
                    <option value="Critical">Critical</option>
                    <option value="Monitoring">Monitoring</option>
                    <option value="Stable">Stable</option>
                    <option value="Follow-Up">Follow-Up</option>
                  </select>
                }
              >
                <div className={styles.listStack}>
                  {filteredPatients.length === 0 ? (
                    <div className={styles.emptyState}>
                      No assigned patients match your search or status filter.
                    </div>
                  ) : (
                    filteredPatients.map((patient) => {
                      const isSelected =
                        selectedPatient?.patientId === patient.patientId;
                      return (
                        <button
                          key={patient.patientId}
                          type="button"
                          onClick={() => handleSelectPatient(patient)}
                          className={`${styles.selectableCard} ${
                            isSelected ? styles.selectableCardActive : ""
                          }`}
                        >
                          <div className={styles.listRow} style={{ padding: 0 }}>
                            <div>
                              <div className={styles.listPrimary}>
                                {patient.fullName}{" "}
                                <span className={styles.listSecondary}>
                                  ({patient.patientId})
                                </span>
                              </div>
                              <div className={styles.listSecondary}>
                                {patient.age} yrs · {patient.gender} ·{" "}
                                {patient.wardBed}
                              </div>
                              <div className={styles.listSecondary}>
                                Diagnosis: {patient.currentDiagnosis}
                              </div>
                            </div>
                            <span
                              className={`${styles.badge} ${
                                STATUS_BADGE_MAP[patient.status]
                              }`}
                            >
                              {patient.status}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </DashboardSection>

              {/* Right Column: Selected Patient Clinical Record */}
              {selectedPatient && (
                <DashboardSection
                  title={`${selectedPatient.fullName} (${selectedPatient.patientId})`}
                  subtitle={`${selectedPatient.department} · ${selectedPatient.wardBed}`}
                  headerRight={
                    <span
                      className={`${styles.badge} ${
                        STATUS_BADGE_MAP[selectedPatient.status]
                      }`}
                    >
                      {selectedPatient.status}
                    </span>
                  }
                >
                  <div className={styles.infoGrid2}>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Age / Gender / Blood</div>
                      <div className={styles.infoTileValue}>
                        {selectedPatient.age} yrs · {selectedPatient.gender} ·{" "}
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
                      <div className={styles.infoTileLabel}>Last Visit</div>
                      <div className={styles.infoTileValue}>
                        {selectedPatient.lastVisit}
                      </div>
                    </div>
                  </div>

                  {/* Allergies & Existing Conditions */}
                  <div className={styles.infoGrid2}>
                    <div className={styles.subMutedBox}>
                      <div className={styles.infoTileLabel} style={{ marginBottom: 6 }}>
                        Allergies
                      </div>
                      <div className={styles.chipList}>
                        {selectedPatient.allergies.map((allergy) => (
                          <span
                            key={allergy}
                            className={`${styles.chipItem} ${
                              allergy !== "None known" ? styles.chipDanger : ""
                            }`}
                          >
                            {allergy}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className={styles.subMutedBox}>
                      <div className={styles.infoTileLabel} style={{ marginBottom: 6 }}>
                        Existing Conditions
                      </div>
                      <div className={styles.chipList}>
                        {selectedPatient.existingConditions.map((cond) => (
                          <span key={cond} className={styles.chipItem}>
                            {cond}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Diagnosis & Treatment Plan */}
                  <form onSubmit={handleSaveClinicalPlan} className={styles.listStack}>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Current Diagnosis</label>
                      <input
                        className={styles.formInput}
                        value={diagnosisDraft}
                        onChange={(e) => setDiagnosisDraft(e.target.value)}
                      />
                    </div>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Treatment Plan</label>
                      <textarea
                        rows={2}
                        className={styles.formTextarea}
                        value={treatmentDraft}
                        onChange={(e) => setTreatmentDraft(e.target.value)}
                      />
                    </div>
                    <div className={styles.formActions}>
                      <button type="submit" className={styles.primaryActionBtn}>
                        Update Diagnosis & Plan
                      </button>
                    </div>
                  </form>

                  {/* Prescribed Medications */}
                  <div>
                    <div className={styles.infoTileLabel} style={{ marginBottom: 8 }}>
                      Prescribed Medications
                    </div>
                    <div className={styles.listStack}>
                      {selectedPatient.prescribedMedications.map((med) => (
                        <div key={med.id} className={styles.listRow}>
                          <div>
                            <div className={styles.listPrimary}>
                              {med.name} · {med.dosage}
                            </div>
                            <div className={styles.listSecondary}>
                              {med.frequency}
                            </div>
                          </div>
                          <span className={`${styles.badge} ${styles.badgeBlue}`}>
                            {med.duration}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Medical History */}
                  <div>
                    <div className={styles.infoTileLabel} style={{ marginBottom: 8 }}>
                      Medical History
                    </div>
                    <div className={styles.listStack}>
                      {selectedPatient.medicalHistory.map((item) => (
                        <div key={item.id} className={styles.subMutedBox}>
                          <div className={styles.listPrimary}>
                            {item.event}{" "}
                            <span className={styles.listSecondary}>
                              ({item.date})
                            </span>
                          </div>
                          <div className={styles.listSecondary}>{item.detail}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Consultation Notes */}
                  <div>
                    <div className={styles.infoTileLabel} style={{ marginBottom: 8 }}>
                      Consultation Notes
                    </div>
                    <form
                      onSubmit={handleAddConsultationNote}
                      className={styles.listStack}
                      style={{ marginBottom: 12 }}
                    >
                      <textarea
                        rows={2}
                        className={styles.formTextarea}
                        placeholder="Add new clinical observation or consultation note..."
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                      />
                      <div className={styles.formActions}>
                        <button type="submit" className={styles.secondaryActionBtn}>
                          + Add Consultation Note
                        </button>
                      </div>
                    </form>

                    <div className={styles.listStack}>
                      {selectedPatient.consultationNotes.map((note) => (
                        <div key={note.id} className={styles.subMutedBox}>
                          <div className={styles.listSecondary}>
                            {note.author} · {note.date}
                          </div>
                          <div className={styles.listPrimary} style={{ marginTop: 4 }}>
                            {note.summary}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </DashboardSection>
              )}
            </div>
          </>
        );
      }}
    </DoctorWorkspaceShell>
  );
}
