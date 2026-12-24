"use client";

import { useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  NURSE_CARE_UPDATES,
  NURSE_MEDICATIONS,
  NURSE_PATIENTS,
  NURSE_TASKS,
  NURSE_VITALS_BY_RANGE,
} from "@/lib/mock/dashboardMockData";
import { VitalsMultiLineChart } from "@/presentation/components/dashboard/DashboardChart";
import {
  BedIcon,
  ClipboardCheckIcon,
  ClockIcon,
  DocumentRecordsIcon,
  PatientsGroupIcon,
  PillIcon,
  PulseMiniIcon,
  SirenAlertIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { NurseWorkspaceShell } from "@/presentation/features/dashboards/nurse/NurseWorkspaceShell";
import { UserOutlineIcon } from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/dashboard.module.css";

interface NurseDashboardViewProps {
  user: AuthenticatedUserProfile;
}

type VitalsRange = keyof typeof NURSE_VITALS_BY_RANGE;

export function NurseDashboardView({ user }: NurseDashboardViewProps) {
  const [vitalsRange, setVitalsRange] = useState<VitalsRange>("Today");
  const [tasks, setTasks] = useState(NURSE_TASKS);

  const filterPatients = (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return NURSE_PATIENTS;
    return NURSE_PATIENTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.ward.toLowerCase().includes(q) ||
        p.bed.toLowerCase().includes(q)
    );
  };

  const toggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const vitalsData = NURSE_VITALS_BY_RANGE[vitalsRange];

  return (
    <NurseWorkspaceShell
      user={user}
      heroHeading={`Welcome Back, Nurse ${user.fullName}!`}
      heroSubtitle="Care. Monitor. Support."
      heroStatus="All assigned patients are under care"
    >
      {({ searchQuery, openModal: setModal }) => {
        const filteredPatients = filterPatients(searchQuery);
        return (
          <>
      {/* Overlapping Stat Cards */}
      <div className={`${styles.grid4} ${styles.overlapRow}`}>
        <DashboardStatCard
          title="Assigned Patients"
          value={24}
          icon={<PatientsGroupIcon width={22} height={22} />}
          tone="blue"
          showArrow
          onClick={() =>
            setModal({
              title: "Assigned Patients",
              description: "24 patients currently assigned to your ward shift.",
            })
          }
        />
        <DashboardStatCard
          title="Beds Occupied"
          value={18}
          icon={<BedIcon width={22} height={22} />}
          tone="cyan"
          showArrow
          onClick={() =>
            setModal({
              title: "Beds Occupied",
              description: "18 of 24 ward beds currently occupied.",
            })
          }
        />
        <DashboardStatCard
          title="Critical Monitoring"
          value={12}
          icon={<PulseMiniIcon width={22} height={22} />}
          tone="cyan"
          showArrow
          onClick={() =>
            setModal({
              title: "Critical Monitoring",
              description: "12 patients scheduled for continuous vital monitoring.",
            })
          }
        />
        <DashboardStatCard
          title="Medication Due"
          value={8}
          icon={<PillIcon width={22} height={22} />}
          tone="purple"
          showArrow
          onClick={() =>
            setModal({
              title: "Medication Due",
              description: "8 scheduled medication doses due in this shift.",
            })
          }
        />
      </div>

      {/* Middle 3-Column Row */}
      <div className={styles.grid3Equal}>
        <DashboardSection
          title="My Patients"
          actionLabel="View All"
          onAction={() =>
            setModal({
              title: "Assigned Patients",
              description: "Patients currently monitored by your nursing team.",
              details: NURSE_PATIENTS.map(
                (p) => `${p.name} — ${p.ward} · ${p.bed} (${p.status})`
              ),
            })
          }
        >
          <div className={styles.listStack}>
            {filteredPatients.map((patient) => (
              <div key={patient.id} className={styles.listRow}>
                <div className={styles.listRowLeft}>
                  <span className={`${styles.iconCircle} ${styles.iconCircleSm} ${styles.toneBlue}`}>
                    <UserOutlineIcon width={16} height={16} />
                  </span>
                  <div>
                    <div className={styles.listPrimary}>{patient.name}</div>
                    <div className={styles.listSecondary}>
                      {patient.ward} · {patient.bed}
                    </div>
                  </div>
                </div>
                <span
                  className={`${styles.badge} ${
                    patient.status === "Critical"
                      ? styles.badgeCritical
                      : patient.status === "Monitoring"
                        ? styles.badgeWarning
                        : styles.badgeSuccess
                  }`}
                >
                  {patient.status}
                </span>
              </div>
            ))}
          </div>
        </DashboardSection>

        <DashboardSection
          title="Nursing Tasks"
          actionLabel="View All"
          onAction={() =>
            setModal({
              title: "Shift Nursing Tasks",
              description: "Check off tasks as you complete ward rounds.",
              details: tasks.map(
                (t) => `${t.completed ? "[Done]" : "[Pending]"} ${t.title} — ${t.detail}`
              ),
            })
          }
        >
          <div className={styles.listStack}>
            {tasks.map((task) => (
              <label key={task.id} className={styles.taskRow}>
                <div className={styles.listRowLeft}>
                  <span
                    className={`${styles.iconCircle} ${styles.iconCircleSm} ${
                      task.tone === "cyan"
                        ? styles.toneCyan
                        : task.tone === "amber"
                          ? styles.toneAmber
                          : styles.toneBlue
                    }`}
                  >
                    <ClipboardCheckIcon width={16} height={16} />
                  </span>
                  <div>
                    <div
                      className={`${styles.listPrimary} ${
                        task.completed ? styles.taskDoneText : ""
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className={styles.listSecondary}>{task.detail}</div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  className={styles.taskCheckbox}
                  aria-label={`Mark ${task.title} as completed`}
                />
              </label>
            ))}
          </div>
        </DashboardSection>

        <DashboardSection
          title="Patient Vitals"
          headerRight={
            <select
              value={vitalsRange}
              onChange={(e) => setVitalsRange(e.target.value as VitalsRange)}
              className={styles.filterSelect}
              aria-label="Select vitals time range"
            >
              <option value="Today">Today</option>
              <option value="Last 24h">Last 24h</option>
              <option value="This Week">This Week</option>
            </select>
          }
        >
          <VitalsMultiLineChart
            labels={vitalsData.labels}
            series={[
              { label: "Heart Rate", color: "#2563eb", values: vitalsData.heartRate },
              { label: "Blood Pressure", color: "#14b8a6", values: vitalsData.bloodPressure },
              { label: "Temperature", color: "#9333ea", values: vitalsData.temperature },
            ]}
          />
        </DashboardSection>
      </div>

      {/* Bottom 3-Column Row */}
      <div className={styles.grid3Equal}>
        <DashboardSection
          title="Medication Schedule"
          actionLabel="View All"
          onAction={() =>
            setModal({
              title: "Medication Schedule",
              description: "Scheduled doses for assigned ward patients.",
              details: NURSE_MEDICATIONS.map(
                (m) => `${m.time} — ${m.name} (${m.status})`
              ),
            })
          }
        >
          <div className={styles.listStack}>
            {NURSE_MEDICATIONS.map((med) => (
              <div key={med.id} className={styles.listRow}>
                <div className={styles.listRowLeft}>
                  <span
                    className={`${styles.iconCircle} ${styles.iconCircleSm} ${
                      med.tone === "blue"
                        ? styles.toneBlue
                        : med.tone === "cyan"
                          ? styles.toneCyan
                          : styles.toneAmber
                    }`}
                  >
                    <ClockIcon width={16} height={16} />
                  </span>
                  <div>
                    <div className={styles.listPrimary}>
                      {med.time} · {med.name}
                    </div>
                  </div>
                </div>
                <span
                  className={`${styles.badge} ${
                    med.status === "Due Now" ? styles.badgeInfo : styles.badgeWarning
                  }`}
                >
                  {med.status}
                </span>
              </div>
            ))}
          </div>
        </DashboardSection>

        <DashboardSection
          title="Patient Care Updates"
          badgeCount={NURSE_CARE_UPDATES.length}
          actionLabel="View All"
          onAction={() =>
            setModal({
              title: "Patient Care Updates",
              description: "Recent shift observations and condition notes.",
              details: NURSE_CARE_UPDATES.map(
                (u) => `${u.title} ${u.detail} (${u.time})`
              ),
            })
          }
        >
          <div className={styles.listStack}>
            {NURSE_CARE_UPDATES.map((update) => (
              <div key={update.id} className={styles.listRow}>
                <div className={styles.listRowLeft}>
                  <span
                    className={`${styles.iconCircle} ${styles.iconCircleSm} ${
                      update.tone === "blue" ? styles.toneBlue : styles.tonePurple
                    }`}
                  >
                    <DocumentRecordsIcon width={16} height={16} />
                  </span>
                  <div>
                    <div className={styles.listPrimary}>{update.title}</div>
                    <div className={styles.listSecondary}>{update.detail}</div>
                  </div>
                </div>
                <span className={styles.listTime}>{update.time}</span>
              </div>
            ))}
          </div>
        </DashboardSection>

        <div className={styles.accentCardCyan}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <span className={`${styles.iconCircle} ${styles.iconCircleLg} ${styles.toneRed}`}>
              <SirenAlertIcon width={26} height={26} />
            </span>
            <div>
              <h2 className={styles.sectionTitle}>Emergency Alerts</h2>
              <p className={styles.listPrimary} style={{ marginTop: "6px" }}>
                No active emergencies
              </p>
              <p className={styles.listSecondary}>All systems are normal.</p>
            </div>
          </div>
        </div>
      </div>
          </>
        );
      }}
    </NurseWorkspaceShell>
  );
}
