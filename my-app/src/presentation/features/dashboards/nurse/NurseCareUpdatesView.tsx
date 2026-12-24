"use client";

import { useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  CareUpdateCategory,
  INITIAL_NURSE_ASSIGNED_PATIENTS,
  INITIAL_NURSE_CARE_UPDATES,
  NurseCareUpdateRecord,
  NurseTaskPriority,
} from "@/lib/mock/nurseWorkspaceMockData";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { NurseWorkspaceShell } from "@/presentation/features/dashboards/nurse/NurseWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface NurseCareUpdatesViewProps {
  user: AuthenticatedUserProfile;
}

const PRIORITY_BADGE_MAP: Record<NurseTaskPriority, string> = {
  High: styles.badgeRed,
  Medium: styles.badgeAmber,
  Low: styles.badgeGreen,
};

export function NurseCareUpdatesView({ user }: NurseCareUpdatesViewProps) {
  const [updates, setUpdates] = useState<NurseCareUpdateRecord[]>(
    INITIAL_NURSE_CARE_UPDATES
  );
  const [categoryFilter, setCategoryFilter] = useState<
    "All" | CareUpdateCategory
  >("All");
  const [selectedPatientId, setSelectedPatientId] = useState(
    INITIAL_NURSE_ASSIGNED_PATIENTS[0]?.patientId ?? "PAT-2402"
  );
  const [category, setCategory] = useState<CareUpdateCategory>("Care Note");
  const [priority, setPriority] = useState<NurseTaskPriority>("Medium");
  const [description, setDescription] = useState("");
  const [doctorCarePlan, setDoctorCarePlan] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleAddUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setFormError("Please enter a care update description.");
      return;
    }

    const patient = INITIAL_NURSE_ASSIGNED_PATIENTS.find(
      (p) => p.patientId === selectedPatientId
    );
    const nowLabel = new Date().toLocaleString("en-GB", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });

    const newRecord: NurseCareUpdateRecord = {
      id: `CU-${Date.now()}`,
      patientId: selectedPatientId,
      patientName: patient?.fullName ?? "Assigned Patient",
      dateTime: nowLabel,
      recordedBy: user.fullName,
      category,
      description: description.trim(),
      priority,
      doctorCarePlan: doctorCarePlan.trim() || undefined,
    };

    setUpdates((prev) => [newRecord, ...prev]);
    setDescription("");
    setDoctorCarePlan("");
    setFormError(null);
    setFeedback(
      `Recorded ${category} update for ${newRecord.patientName} (${newRecord.patientId}).`
    );
  };

  return (
    <NurseWorkspaceShell
      user={user}
      heroHeading="Patient Care Updates"
      heroSubtitle="Record nursing observations, recovery progress, condition changes, and review doctor instructions."
      heroStatus={`${updates.length} care updates logged for assigned patients`}
      searchPlaceholder="Search care updates by patient, staff, or description..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = updates.filter((u) => {
          const matchesCat =
            categoryFilter === "All" || u.category === categoryFilter;
          const matchesQuery =
            !q ||
            u.patientName.toLowerCase().includes(q) ||
            u.patientId.toLowerCase().includes(q) ||
            u.recordedBy.toLowerCase().includes(q) ||
            u.description.toLowerCase().includes(q);
          return matchesCat && matchesQuery;
        });

        return (
          <>
            {feedback && (
              <div
                className={`${styles.feedbackBanner} ${styles.feedbackSuccess}`}
                role="status"
              >
                {feedback}
              </div>
            )}

            <div className={`${styles.splitWorkspace} ${styles.overlapRow}`}>
              {/* Left: Add Update Form */}
              <DashboardSection
                title="Add Care Update"
                subtitle="Log daily nursing observations, recovery progress, or escalate critical changes."
              >
                <form onSubmit={handleAddUpdate} className={styles.listStack}>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Patient</label>
                    <select
                      className={styles.formSelect}
                      value={selectedPatientId}
                      onChange={(e) => setSelectedPatientId(e.target.value)}
                    >
                      {INITIAL_NURSE_ASSIGNED_PATIENTS.map((p) => (
                        <option key={p.patientId} value={p.patientId}>
                          {p.fullName} ({p.patientId}) — {p.roomBed}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGrid2}>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Update Category</label>
                      <select
                        className={styles.formSelect}
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as CareUpdateCategory)
                        }
                      >
                        <option value="Care Note">Care Note</option>
                        <option value="Condition Change">Condition Change</option>
                        <option value="Recovery Progress">Recovery Progress</option>
                        <option value="Doctor Instruction">Doctor Instruction</option>
                        <option value="Critical Alert">Critical Alert</option>
                      </select>
                    </div>
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Priority</label>
                      <select
                        className={styles.formSelect}
                        value={priority}
                        onChange={(e) =>
                          setPriority(e.target.value as NurseTaskPriority)
                        }
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                  </div>

                  <div className={styles.formField}>
                    <label className={styles.formLabel}>
                      Observation / Care Update *
                    </label>
                    <textarea
                      rows={3}
                      className={styles.formTextarea}
                      placeholder="Describe patient condition change, recovery progress, or nursing observation..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  <div className={styles.formField}>
                    <label className={styles.formLabel}>
                      Doctor Instruction / Care Plan Reference (Optional)
                    </label>
                    <input
                      className={styles.formInput}
                      placeholder="e.g. Maintain oxygen 2L/min per Dr. Rao"
                      value={doctorCarePlan}
                      onChange={(e) => setDoctorCarePlan(e.target.value)}
                    />
                  </div>

                  {formError && (
                    <div
                      className={`${styles.feedbackBanner} ${styles.feedbackError}`}
                    >
                      {formError}
                    </div>
                  )}

                  <div className={styles.formActions}>
                    <button type="submit" className={styles.primaryActionBtn}>
                      Post Care Update
                    </button>
                  </div>
                </form>
              </DashboardSection>

              {/* Right: Care History Timeline */}
              <DashboardSection
                title="Patient Care History"
                subtitle="Updates recorded by nursing staff and attending physicians."
                headerRight={
                  <select
                    aria-label="Filter care updates by category"
                    className={styles.filterSelect}
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(
                        e.target.value as "All" | CareUpdateCategory
                      )
                    }
                  >
                    <option value="All">All Categories</option>
                    <option value="Care Note">Care Note</option>
                    <option value="Condition Change">Condition Change</option>
                    <option value="Recovery Progress">Recovery Progress</option>
                    <option value="Doctor Instruction">Doctor Instruction</option>
                    <option value="Critical Alert">Critical Alert</option>
                  </select>
                }
              >
                <div className={styles.listStack}>
                  {filtered.length === 0 ? (
                    <div className={styles.emptyState}>
                      No care updates match the active search or filter.
                    </div>
                  ) : (
                    filtered.map((item) => (
                      <div key={item.id} className={styles.subMutedBox}>
                        <div className={styles.listRow} style={{ padding: 0 }}>
                          <div>
                            <div className={styles.listPrimary}>
                              {item.patientName}{" "}
                              <span className={styles.listSecondary}>
                                ({item.patientId})
                              </span>
                            </div>
                            <div className={styles.listSecondary}>
                              {item.dateTime} · Recorded by {item.recordedBy}
                            </div>
                          </div>
                          <div className={styles.actionRowCompact}>
                            <span className={`${styles.badge} ${styles.badgeBlue}`}>
                              {item.category}
                            </span>
                            <span
                              className={`${styles.badge} ${
                                PRIORITY_BADGE_MAP[item.priority]
                              }`}
                            >
                              {item.priority}
                            </span>
                          </div>
                        </div>

                        <p
                          className={styles.listPrimary}
                          style={{ marginTop: 8, fontWeight: 500 }}
                        >
                          {item.description}
                        </p>

                        {item.doctorCarePlan && (
                          <div
                            className={styles.listSecondary}
                            style={{ marginTop: 6 }}
                          >
                            <strong>Doctor Care Plan:</strong>{" "}
                            {item.doctorCarePlan}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </DashboardSection>
            </div>
          </>
        );
      }}
    </NurseWorkspaceShell>
  );
}
