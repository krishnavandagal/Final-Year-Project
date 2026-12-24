"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  DoctorAssignedPatient,
  INITIAL_DOCTOR_ASSIGNED_PATIENTS,
  PatientClinicalStatus,
} from "@/lib/mock/doctorWorkspaceMockData";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DoctorWorkspaceShell } from "@/presentation/features/dashboards/doctor/DoctorWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface DoctorPatientDetailViewProps {
  user: AuthenticatedUserProfile;
  patientId: string;
}

const STATUS_BADGE_MAP: Record<PatientClinicalStatus, string> = {
  Stable: styles.badgeGreen,
  Monitoring: styles.badgeAmber,
  Critical: styles.badgeRed,
  "Follow-Up": styles.badgeBlue,
};

export function DoctorPatientDetailView({
  user,
  patientId,
}: DoctorPatientDetailViewProps) {
  const initialPatient =
    INITIAL_DOCTOR_ASSIGNED_PATIENTS.find(
      (p) => p.patientId.toLowerCase() === patientId.toLowerCase()
    ) ?? null;

  const [patient, setPatient] = useState<DoctorAssignedPatient | null>(
    initialPatient
  );
  const [diagnosisDraft, setDiagnosisDraft] = useState(
    initialPatient?.currentDiagnosis ?? ""
  );
  const [treatmentDraft, setTreatmentDraft] = useState(
    initialPatient?.treatmentPlan ?? ""
  );
  const [noteDraft, setNoteDraft] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSaveClinicalPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient) return;
    if (!diagnosisDraft.trim() || !treatmentDraft.trim()) {
      setFeedback("Diagnosis and treatment plan cannot be empty.");
      return;
    }

    setPatient({
      ...patient,
      currentDiagnosis: diagnosisDraft.trim(),
      treatmentPlan: treatmentDraft.trim(),
    });
    setFeedback(`Updated diagnosis & treatment plan for ${patient.fullName}.`);
  };

  const handleAddConsultationNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient || !noteDraft.trim()) return;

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

    setPatient({
      ...patient,
      consultationNotes: [
        {
          id: `cn-${Date.now()}`,
          date: nowLabel,
          author: authorName,
          summary: noteDraft.trim(),
        },
        ...patient.consultationNotes,
      ],
    });
    setNoteDraft("");
    setFeedback(`Added consultation note for ${patient.fullName}.`);
  };

  return (
    <DoctorWorkspaceShell
      user={user}
      heroHeading={
        patient ? `${patient.fullName} (${patient.patientId})` : "Patient Not Found"
      }
      heroSubtitle={
        patient
          ? `${patient.department} · ${patient.wardBed}`
          : "The requested patient record could not be found."
      }
      heroStatus={
        patient
          ? `Clinical Status: ${patient.status}`
          : "Return to My Patients roster"
      }
    >
      {() => (
        <>
          <div className={styles.overlapRow}>
            <Link
              href="/dashboard/doctor/my-patients"
              className={styles.secondaryActionBtn}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              ← Back to My Patients
            </Link>
          </div>

          {!patient ? (
            <DashboardSection title="Patient Record Not Found">
              <div className={styles.emptyState}>
                No assigned patient matches ID &ldquo;{patientId}&rdquo;.
              </div>
            </DashboardSection>
          ) : (
            <>
              {feedback && (
                <div
                  className={`${styles.feedbackBanner} ${styles.feedbackSuccess}`}
                  role="status"
                >
                  {feedback}
                </div>
              )}

              <DashboardSection
                title={`${patient.fullName} (${patient.patientId})`}
                subtitle={`${patient.department} · ${patient.wardBed}`}
                headerRight={
                  <span
                    className={`${styles.badge} ${
                      STATUS_BADGE_MAP[patient.status]
                    }`}
                  >
                    {patient.status}
                  </span>
                }
              >
                <div className={styles.patientDetailsStack}>
                  <div className={styles.infoGrid2}>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Age / Gender / Blood</div>
                      <div className={styles.infoTileValue}>
                        {patient.age} yrs · {patient.gender} · {patient.bloodGroup}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Contact Number</div>
                      <div className={styles.infoTileValue}>
                        {patient.contactNumber}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Email</div>
                      <div className={styles.infoTileValue}>{patient.email}</div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Last Visit</div>
                      <div className={styles.infoTileValue}>
                        {patient.lastVisit}
                      </div>
                    </div>
                  </div>

                  <div className={styles.subMutedBox}>
                    <div className={styles.infoTileLabel}>Residential Address</div>
                    <div className={styles.infoTileValue}>{patient.address}</div>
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
                        {patient.allergies.map((allergy) => (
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
                      <div
                        className={styles.infoTileLabel}
                        style={{ marginBottom: 8 }}
                      >
                        Existing Conditions
                      </div>
                      <div className={styles.chipList}>
                        {patient.existingConditions.map((cond) => (
                          <span key={cond} className={styles.chipItem}>
                            {cond}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <form
                    onSubmit={handleSaveClinicalPlan}
                    className={`${styles.subMutedBox} ${styles.listStack}`}
                  >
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
                        rows={3}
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

                  <div className={styles.detailSectionGroup}>
                    <div className={styles.infoTileLabel}>
                      Prescribed Medications
                    </div>
                    <div className={styles.listStack}>
                      {patient.prescribedMedications.map((med) => (
                        <div key={med.id} className={styles.subMutedBox}>
                          <div className={styles.listRow} style={{ padding: 0 }}>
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
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={styles.detailSectionGroup}>
                    <div className={styles.infoTileLabel}>Medical History</div>
                    <div className={styles.listStack}>
                      {patient.medicalHistory.map((item) => (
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

                  <div className={styles.detailSectionGroup}>
                    <div className={styles.infoTileLabel}>Consultation Notes</div>
                    <form
                      onSubmit={handleAddConsultationNote}
                      className={styles.listStack}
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
                      {patient.consultationNotes.map((note) => (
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
                </div>
              </DashboardSection>
            </>
          )}
        </>
      )}
    </DoctorWorkspaceShell>
  );
}
