"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  INITIAL_NURSE_TASKS,
  NurseTaskPriority,
  NurseTaskRecord,
  NurseTaskStatus,
} from "@/lib/mock/nurseWorkspaceMockData";
import {
  ClipboardCheckIcon,
  ClockIcon,
  CloseXIcon,
  PulseMiniIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { ShieldCheckSolidIcon } from "@/presentation/components/icons/MediEdgeIcons";
import { NurseWorkspaceShell } from "@/presentation/features/dashboards/nurse/NurseWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface NurseTasksViewProps {
  user: AuthenticatedUserProfile;
}

const PRIORITY_BADGE_MAP: Record<NurseTaskPriority, string> = {
  High: styles.badgeRed,
  Medium: styles.badgeAmber,
  Low: styles.badgeGreen,
};

const STATUS_BADGE_MAP: Record<NurseTaskStatus, string> = {
  Pending: styles.badgeAmber,
  "In Progress": styles.badgeBlue,
  Completed: styles.badgeGreen,
};

export function NurseTasksView({ user }: NurseTasksViewProps) {
  const [tasks, setTasks] = useState<NurseTaskRecord[]>(INITIAL_NURSE_TASKS);
  const [statusFilter, setStatusFilter] = useState<"All" | NurseTaskStatus>("All");
  const [priorityFilter, setPriorityFilter] = useState<
    "All" | NurseTaskPriority
  >("All");
  const [editingTask, setEditingTask] = useState<NurseTaskRecord | null>(null);
  const [bpDraft, setBpDraft] = useState("");
  const [tempDraft, setTempDraft] = useState("");
  const [pulseDraft, setPulseDraft] = useState("");
  const [spo2Draft, setSpo2Draft] = useState("");
  const [notesDraft, setNotesDraft] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const summary = useMemo(() => {
    const total = tasks.length;
    const pending = tasks.filter((t) => t.status === "Pending").length;
    const overdue = tasks.filter(
      (t) => t.isOverdue && t.status !== "Completed"
    ).length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    return { total, pending, overdue, completed };
  }, [tasks]);

  const updateTaskStatus = (taskId: string, nextStatus: NurseTaskStatus) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.taskId === taskId
          ? {
              ...t,
              status: nextStatus,
              isOverdue: nextStatus === "Completed" ? false : t.isOverdue,
            }
          : t
      )
    );
    setFeedback(`Task ${taskId} updated to ${nextStatus}.`);
  };

  const openVitalsNotesModal = (task: NurseTaskRecord) => {
    setEditingTask(task);
    setBpDraft(task.vitals?.bp ?? "120/80");
    setTempDraft(task.vitals?.temp ?? "98.6");
    setPulseDraft(task.vitals?.pulse ?? "76");
    setSpo2Draft(task.vitals?.spo2 ?? "98");
    setNotesDraft(task.notes);
  };

  const handleSaveTaskVitals = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;

    setTasks((prev) =>
      prev.map((t) =>
        t.taskId === editingTask.taskId
          ? {
              ...t,
              vitals: {
                bp: bpDraft.trim() || "120/80",
                temp: tempDraft.trim() || "98.6",
                pulse: pulseDraft.trim() || "76",
                spo2: spo2Draft.trim() || "98",
              },
              notes: notesDraft.trim() || t.notes,
            }
          : t
      )
    );
    setFeedback(
      `Saved vitals and nursing observations for ${editingTask.patientName} (${editingTask.taskId}).`
    );
    setEditingTask(null);
  };

  return (
    <NurseWorkspaceShell
      user={user}
      heroHeading="Nursing Tasks & Vitals"
      heroSubtitle="Track daily nursing responsibilities, record vital signs, and manage patient monitoring schedules."
      heroStatus={`${summary.overdue} overdue · ${summary.pending} pending tasks`}
      searchPlaceholder="Search task ID, patient name, Patient ID, or description..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = tasks.filter((t) => {
          const matchesStatus =
            statusFilter === "All" || t.status === statusFilter;
          const matchesPriority =
            priorityFilter === "All" || t.priority === priorityFilter;
          const matchesQuery =
            !q ||
            t.taskId.toLowerCase().includes(q) ||
            t.patientName.toLowerCase().includes(q) ||
            t.patientId.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q);
          return matchesStatus && matchesPriority && matchesQuery;
        });

        return (
          <>
            <div className={`${styles.grid4} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Total Tasks"
                value={summary.total}
                subtitle="Assigned for shift"
                icon={<ClipboardCheckIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title="Pending"
                value={summary.pending}
                subtitle="Awaiting completion"
                icon={<ClockIcon width={22} height={22} />}
                tone="amber"
              />
              <DashboardStatCard
                title="Overdue"
                value={summary.overdue}
                subtitle="Immediate attention"
                icon={<PulseMiniIcon width={22} height={22} />}
                tone="red"
              />
              <DashboardStatCard
                title="Completed"
                value={summary.completed}
                subtitle="Done this shift"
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
              title="Daily Nursing Task List"
              subtitle="Filter by status or priority, record vital signs, add nursing observations, and update task progress."
              headerRight={
                <div className={styles.filterGroup}>
                  <select
                    aria-label="Filter tasks by status"
                    className={styles.filterSelect}
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as "All" | NurseTaskStatus)
                    }
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <select
                    aria-label="Filter tasks by priority"
                    className={styles.filterSelect}
                    value={priorityFilter}
                    onChange={(e) =>
                      setPriorityFilter(
                        e.target.value as "All" | NurseTaskPriority
                      )
                    }
                  >
                    <option value="All">All Priorities</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              }
            >
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Task ID</th>
                      <th>Patient</th>
                      <th>Task Description</th>
                      <th>Assigned Time</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={7}>
                          <div className={styles.emptyState}>
                            No nursing tasks match the active filters.
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filtered.map((task) => (
                        <tr key={task.taskId}>
                          <td>
                            <strong>{task.taskId}</strong>
                            {task.isOverdue && task.status !== "Completed" && (
                              <div className={styles.listSecondary} style={{ color: "#b91c1c", fontWeight: 700 }}>
                                Overdue
                              </div>
                            )}
                          </td>
                          <td>
                            <div className={styles.listPrimary}>
                              {task.patientName}
                            </div>
                            <div className={styles.listSecondary}>
                              {task.patientId}
                            </div>
                          </td>
                          <td>
                            <div className={styles.listPrimary}>
                              {task.description}
                            </div>
                            <div className={styles.listSecondary}>
                              {task.vitals
                                ? `Vitals: BP ${task.vitals.bp} · ${task.vitals.temp}°F · HR ${task.vitals.pulse} · SpO2 ${task.vitals.spo2}%`
                                : task.notes}
                            </div>
                          </td>
                          <td>{task.assignedDateTime}</td>
                          <td>
                            <span
                              className={`${styles.badge} ${
                                PRIORITY_BADGE_MAP[task.priority]
                              }`}
                            >
                              {task.priority}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`${styles.badge} ${
                                STATUS_BADGE_MAP[task.status]
                              }`}
                            >
                              {task.status}
                            </span>
                          </td>
                          <td>
                            <div className={styles.actionRowCompact}>
                              <button
                                type="button"
                                className={styles.tableActionBtn}
                                onClick={() => openVitalsNotesModal(task)}
                              >
                                Vitals / Note
                              </button>
                              {task.status === "Pending" && (
                                <button
                                  type="button"
                                  className={styles.tableSecondaryBtn}
                                  onClick={() =>
                                    updateTaskStatus(task.taskId, "In Progress")
                                  }
                                >
                                  Start
                                </button>
                              )}
                              {task.status !== "Completed" && (
                                <button
                                  type="button"
                                  className={styles.tableActionBtn}
                                  onClick={() =>
                                    updateTaskStatus(task.taskId, "Completed")
                                  }
                                >
                                  Complete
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

            {editingTask && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label="Record Vitals & Nursing Observations"
                onClick={() => setEditingTask(null)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <div>
                      <h3 className={styles.modalTitle}>
                        {editingTask.patientName} ({editingTask.taskId})
                      </h3>
                      <p className={styles.sectionSubtitle}>
                        {editingTask.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close vitals modal"
                      onClick={() => setEditingTask(null)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <form onSubmit={handleSaveTaskVitals} className={styles.listStack}>
                    <div className={styles.formGrid2}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Blood Pressure (mmHg)
                        </label>
                        <input
                          className={styles.formInput}
                          value={bpDraft}
                          onChange={(e) => setBpDraft(e.target.value)}
                          placeholder="120/80"
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Temperature (°F)
                        </label>
                        <input
                          className={styles.formInput}
                          value={tempDraft}
                          onChange={(e) => setTempDraft(e.target.value)}
                          placeholder="98.6"
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Pulse (bpm)</label>
                        <input
                          className={styles.formInput}
                          value={pulseDraft}
                          onChange={(e) => setPulseDraft(e.target.value)}
                          placeholder="76"
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Oxygen Level (SpO2 %)
                        </label>
                        <input
                          className={styles.formInput}
                          value={spo2Draft}
                          onChange={(e) => setSpo2Draft(e.target.value)}
                          placeholder="98"
                        />
                      </div>
                    </div>

                    <div className={styles.formField}>
                      <label className={styles.formLabel}>
                        Nursing Observations & Notes
                      </label>
                      <textarea
                        rows={3}
                        className={styles.formTextarea}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                      />
                    </div>

                    <div className={styles.formActions}>
                      <button
                        type="button"
                        className={styles.secondaryActionBtn}
                        onClick={() => setEditingTask(null)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className={styles.primaryActionBtn}>
                        Save Vitals & Notes
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        );
      }}
    </NurseWorkspaceShell>
  );
}
