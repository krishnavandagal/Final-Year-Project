"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  INITIAL_RECEPTIONIST_PATIENTS,
  RECEPTION_DOCTORS_BY_DEPARTMENT,
  ReceptionistPatientRecord,
  ReceptionistRegistrationStatus,
} from "@/lib/mock/receptionistWorkspaceMockData";
import {
  CloseXIcon,
  PatientsGroupIcon,
  UserPlusIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { ReceptionistWorkspaceShell } from "@/presentation/features/dashboards/receptionist/ReceptionistWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface ReceptionistPatientRegistrationViewProps {
  user: AuthenticatedUserProfile;
}

const DEPARTMENTS = Object.keys(RECEPTION_DOCTORS_BY_DEPARTMENT);

interface PatientFormState {
  fullName: string;
  dateOfBirth: string;
  age: string;
  gender: "Male" | "Female" | "Other";
  bloodGroup: string;
  mobileNumber: string;
  email: string;
  residentialAddress: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  existingConditions: string;
  knownAllergies: string;
  medicalHistory: string;
  registrationDate: string;
  assignedDepartment: string;
  registrationStatus: ReceptionistRegistrationStatus;
}

function createEmptyForm(): PatientFormState {
  return {
    fullName: "",
    dateOfBirth: "",
    age: "",
    gender: "Female",
    bloodGroup: "O+",
    mobileNumber: "",
    email: "",
    residentialAddress: "",
    emergencyContactName: "",
    emergencyContactNumber: "",
    existingConditions: "",
    knownAllergies: "",
    medicalHistory: "",
    registrationDate: new Date().toISOString().slice(0, 10),
    assignedDepartment: DEPARTMENTS[0] ?? "Cardiology",
    registrationStatus: "Registered",
  };
}

function generateNextPatientId(records: ReceptionistPatientRecord[]): string {
  const maxNum = records.reduce((max, rec) => {
    const match = rec.patientId.match(/\d+/);
    const num = match ? Number.parseInt(match[0], 10) : 2500;
    return Math.max(max, num);
  }, 2500);
  return `PAT-${maxNum + 1}`;
}

export function ReceptionistPatientRegistrationView({
  user,
}: ReceptionistPatientRegistrationViewProps) {
  const [patients, setPatients] = useState<ReceptionistPatientRecord[]>(
    INITIAL_RECEPTIONIST_PATIENTS
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PatientFormState>(createEmptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [viewingPatient, setViewingPatient] =
    useState<ReceptionistPatientRecord | null>(null);

  const nextPatientId = useMemo(
    () => generateNextPatientId(patients),
    [patients]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.fullName.trim() ||
      !form.dateOfBirth ||
      !form.age.trim() ||
      !form.mobileNumber.trim() ||
      !form.residentialAddress.trim() ||
      !form.emergencyContactName.trim() ||
      !form.emergencyContactNumber.trim()
    ) {
      setFormError(
        "Please complete all required Personal, Contact, and Emergency Contact fields."
      );
      return;
    }

    const parsedAge = Math.max(0, Number.parseInt(form.age, 10) || 0);

    if (editingId) {
      setPatients((prev) =>
        prev.map((p) =>
          p.patientId === editingId
            ? {
                ...p,
                fullName: form.fullName.trim(),
                dateOfBirth: form.dateOfBirth,
                age: parsedAge,
                gender: form.gender,
                bloodGroup: form.bloodGroup,
                mobileNumber: form.mobileNumber.trim(),
                email: form.email.trim(),
                residentialAddress: form.residentialAddress.trim(),
                emergencyContactName: form.emergencyContactName.trim(),
                emergencyContactNumber: form.emergencyContactNumber.trim(),
                existingConditions:
                  form.existingConditions.trim() || "None reported",
                knownAllergies: form.knownAllergies.trim() || "None known",
                medicalHistory:
                  form.medicalHistory.trim() || "No prior history recorded",
                registrationDate: form.registrationDate,
                assignedDepartment: form.assignedDepartment,
                registrationStatus: form.registrationStatus,
              }
            : p
        )
      );
      setConfirmation(
        `Updated registration record for ${form.fullName.trim()} (${editingId}).`
      );
      setEditingId(null);
    } else {
      const created: ReceptionistPatientRecord = {
        patientId: nextPatientId,
        fullName: form.fullName.trim(),
        dateOfBirth: form.dateOfBirth,
        age: parsedAge,
        gender: form.gender,
        bloodGroup: form.bloodGroup,
        mobileNumber: form.mobileNumber.trim(),
        email: form.email.trim(),
        residentialAddress: form.residentialAddress.trim(),
        emergencyContactName: form.emergencyContactName.trim(),
        emergencyContactNumber: form.emergencyContactNumber.trim(),
        existingConditions: form.existingConditions.trim() || "None reported",
        knownAllergies: form.knownAllergies.trim() || "None known",
        medicalHistory:
          form.medicalHistory.trim() || "No prior history recorded",
        registrationDate: form.registrationDate,
        assignedDepartment: form.assignedDepartment,
        registrationStatus: form.registrationStatus,
      };
      setPatients((prev) => [created, ...prev]);
      setConfirmation(
        `Patient registered successfully! Generated Patient ID: ${created.patientId} (${created.fullName}).`
      );
    }

    setFormError(null);
    setForm(createEmptyForm());
  };

  const handleEditPatient = (patient: ReceptionistPatientRecord) => {
    setEditingId(patient.patientId);
    setForm({
      fullName: patient.fullName,
      dateOfBirth: patient.dateOfBirth,
      age: String(patient.age),
      gender: patient.gender,
      bloodGroup: patient.bloodGroup,
      mobileNumber: patient.mobileNumber,
      email: patient.email,
      residentialAddress: patient.residentialAddress,
      emergencyContactName: patient.emergencyContactName,
      emergencyContactNumber: patient.emergencyContactNumber,
      existingConditions: patient.existingConditions,
      knownAllergies: patient.knownAllergies,
      medicalHistory: patient.medicalHistory,
      registrationDate: patient.registrationDate,
      assignedDepartment: patient.assignedDepartment,
      registrationStatus: patient.registrationStatus,
    });
    setFormError(null);
    setConfirmation(null);
  };

  return (
    <ReceptionistWorkspaceShell
      user={user}
      heroHeading="Patient Registration"
      heroSubtitle="Register new patients, generate Patient IDs, and maintain front-desk registration records."
      heroStatus={`Next Patient ID: ${nextPatientId}`}
      searchPlaceholder="Search registered patients by ID, name, mobile, or department..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = patients.filter(
          (p) =>
            !q ||
            p.patientId.toLowerCase().includes(q) ||
            p.fullName.toLowerCase().includes(q) ||
            p.mobileNumber.toLowerCase().includes(q) ||
            p.assignedDepartment.toLowerCase().includes(q)
        );

        return (
          <>
            <div className={`${styles.grid2} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Registered Patients"
                value={patients.length}
                subtitle="Front-desk intake records"
                icon={<PatientsGroupIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title={editingId ? `Editing ${editingId}` : nextPatientId}
                subtitle={
                  editingId
                    ? "Updating existing patient record"
                    : "Auto-generated next Patient ID"
                }
                icon={<UserPlusIcon width={22} height={22} />}
                tone="green"
              />
            </div>

            {confirmation && (
              <div
                className={`${styles.feedbackBanner} ${styles.feedbackSuccess}`}
                role="status"
              >
                {confirmation}
              </div>
            )}

            <DashboardSection
              title={
                editingId
                  ? `Update Patient Registration (${editingId})`
                  : "New Patient Registration Form"
              }
              subtitle="Complete personal, contact, basic medical, and department registration details."
            >
              <form onSubmit={handleSubmit} className={styles.listStack} style={{ gap: 18 }}>
                {/* Personal Information */}
                <div className={styles.subMutedBox}>
                  <div className={styles.infoTileLabel} style={{ marginBottom: 10 }}>
                    1. Personal Information
                  </div>
                  <div className={styles.formGrid3}>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Patient Name *</label>
                      <input
                        className={styles.formInput}
                        placeholder="Full legal name"
                        value={form.fullName}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, fullName: e.target.value }))
                        }
                      />
                    </div>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Date of Birth *</label>
                      <input
                        type="date"
                        className={styles.formInput}
                        value={form.dateOfBirth}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, dateOfBirth: e.target.value }))
                        }
                      />
                    </div>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Age *</label>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        className={styles.formInput}
                        placeholder="Years"
                        value={form.age}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, age: e.target.value }))
                        }
                      />
                    </div>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Gender</label>
                      <select
                        className={styles.formSelect}
                        value={form.gender}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            gender: e.target.value as PatientFormState["gender"],
                          }))
                        }
                      >
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Blood Group</label>
                      <select
                        className={styles.formSelect}
                        value={form.bloodGroup}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, bloodGroup: e.target.value }))
                        }
                      >
                        {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map(
                          (bg) => (
                            <option key={bg} value={bg}>
                              {bg}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className={styles.subMutedBox}>
                  <div className={styles.infoTileLabel} style={{ marginBottom: 10 }}>
                    2. Contact Information
                  </div>
                  <div className={styles.formGrid2}>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Mobile Number *</label>
                      <input
                        className={styles.formInput}
                        placeholder="+91 98765 00000"
                        value={form.mobileNumber}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, mobileNumber: e.target.value }))
                        }
                      />
                    </div>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Email Address</label>
                      <input
                        type="email"
                        className={styles.formInput}
                        placeholder="patient@example.com"
                        value={form.email}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, email: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className={styles.formField} style={{ marginTop: 12 }}>
                    <label className={styles.formLabel}>
                      Residential Address *
                    </label>
                    <input
                      className={styles.formInput}
                      placeholder="Street, locality, city, PIN"
                      value={form.residentialAddress}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          residentialAddress: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className={styles.formGrid2} style={{ marginTop: 12 }}>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>
                        Emergency Contact Name *
                      </label>
                      <input
                        className={styles.formInput}
                        placeholder="Relative or guardian name"
                        value={form.emergencyContactName}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            emergencyContactName: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>
                        Emergency Contact Number *
                      </label>
                      <input
                        className={styles.formInput}
                        placeholder="+91 98765 00001"
                        value={form.emergencyContactNumber}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            emergencyContactNumber: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Basic Medical & Registration Information */}
                <div className={styles.grid2}>
                  <div className={styles.subMutedBox}>
                    <div
                      className={styles.infoTileLabel}
                      style={{ marginBottom: 10 }}
                    >
                      3. Basic Medical Information
                    </div>
                    <div className={styles.listStack}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Existing Medical Conditions
                        </label>
                        <input
                          className={styles.formInput}
                          placeholder="e.g. Hypertension, Diabetes"
                          value={form.existingConditions}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              existingConditions: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Known Allergies
                        </label>
                        <input
                          className={styles.formInput}
                          placeholder="e.g. Penicillin, Latex"
                          value={form.knownAllergies}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              knownAllergies: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Relevant Medical History
                        </label>
                        <textarea
                          rows={2}
                          className={styles.formTextarea}
                          placeholder="Brief intake summary..."
                          value={form.medicalHistory}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              medicalHistory: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className={styles.subMutedBox}>
                    <div
                      className={styles.infoTileLabel}
                      style={{ marginBottom: 10 }}
                    >
                      4. Registration Information
                    </div>
                    <div className={styles.listStack}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Registration Date
                        </label>
                        <input
                          type="date"
                          className={styles.formInput}
                          value={form.registrationDate}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              registrationDate: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Assigned Department
                        </label>
                        <select
                          className={styles.formSelect}
                          value={form.assignedDepartment}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              assignedDepartment: e.target.value,
                            }))
                          }
                        >
                          {DEPARTMENTS.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Registration Status
                        </label>
                        <select
                          className={styles.formSelect}
                          value={form.registrationStatus}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              registrationStatus: e.target
                                .value as ReceptionistRegistrationStatus,
                            }))
                          }
                        >
                          <option value="Registered">Registered</option>
                          <option value="Active Outpatient">
                            Active Outpatient
                          </option>
                          <option value="Admitted">Admitted</option>
                          <option value="Pending Verification">
                            Pending Verification
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {formError && (
                  <div
                    className={`${styles.feedbackBanner} ${styles.feedbackError}`}
                  >
                    {formError}
                  </div>
                )}

                <div className={styles.formActions}>
                  {editingId && (
                    <button
                      type="button"
                      className={styles.secondaryActionBtn}
                      onClick={() => {
                        setEditingId(null);
                        setForm(createEmptyForm());
                        setFormError(null);
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.secondaryActionBtn}
                    onClick={() => {
                      setForm(createEmptyForm());
                      setFormError(null);
                    }}
                  >
                    Reset Form
                  </button>
                  <button type="submit" className={styles.primaryActionBtn}>
                    {editingId
                      ? "Save Registration Changes"
                      : "Register Patient"}
                  </button>
                </div>
              </form>
            </DashboardSection>

            <DashboardSection
              title="Registered Patient Records"
              subtitle="View or update existing patient registration records."
            >
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Patient ID</th>
                      <th>Patient Name</th>
                      <th>Age / Gender</th>
                      <th>Mobile</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((patient) => (
                      <tr key={patient.patientId}>
                        <td>
                          <strong>{patient.patientId}</strong>
                        </td>
                        <td>
                          <div className={styles.listPrimary}>
                            {patient.fullName}
                          </div>
                          <div className={styles.listSecondary}>
                            Blood: {patient.bloodGroup} · Reg:{" "}
                            {patient.registrationDate}
                          </div>
                        </td>
                        <td>
                          {patient.age} yrs · {patient.gender}
                        </td>
                        <td>{patient.mobileNumber}</td>
                        <td>{patient.assignedDepartment}</td>
                        <td>
                          <span className={`${styles.badge} ${styles.badgeBlue}`}>
                            {patient.registrationStatus}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <div className={styles.actionRowCompact}>
                            <button
                              type="button"
                              className={styles.tableActionBtn}
                              onClick={() => setViewingPatient(patient)}
                            >
                              View
                            </button>
                            <button
                              type="button"
                              className={styles.tableSecondaryBtn}
                              onClick={() => handleEditPatient(patient)}
                            >
                              Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DashboardSection>

            {viewingPatient && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label="Registered Patient Summary"
                onClick={() => setViewingPatient(null)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <div>
                      <h3 className={styles.modalTitle}>
                        {viewingPatient.fullName} ({viewingPatient.patientId})
                      </h3>
                      <p className={styles.sectionSubtitle}>
                        {viewingPatient.assignedDepartment} ·{" "}
                        {viewingPatient.registrationStatus}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close registration details"
                      onClick={() => setViewingPatient(null)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <div className={styles.infoGrid2}>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>DOB / Age / Blood</div>
                      <div className={styles.infoTileValue}>
                        {viewingPatient.dateOfBirth} ({viewingPatient.age} yrs) ·{" "}
                        {viewingPatient.bloodGroup}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Contact</div>
                      <div className={styles.infoTileValue}>
                        {viewingPatient.mobileNumber}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Emergency Contact</div>
                      <div className={styles.infoTileValue}>
                        {viewingPatient.emergencyContactName} (
                        {viewingPatient.emergencyContactNumber})
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Allergies</div>
                      <div className={styles.infoTileValue}>
                        {viewingPatient.knownAllergies}
                      </div>
                    </div>
                  </div>

                  <div className={styles.subMutedBox}>
                    <div className={styles.infoTileLabel}>Address & History</div>
                    <div className={styles.listSecondary} style={{ marginTop: 4 }}>
                      {viewingPatient.residentialAddress}
                    </div>
                    <div className={styles.listSecondary} style={{ marginTop: 4 }}>
                      Conditions: {viewingPatient.existingConditions} · History:{" "}
                      {viewingPatient.medicalHistory}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        );
      }}
    </ReceptionistWorkspaceShell>
  );
}
