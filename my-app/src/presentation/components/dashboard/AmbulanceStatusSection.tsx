"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AmbulanceAvailabilityStatus,
  AmbulanceFleetRecord,
  AmbulanceFleetSummary,
} from "@/domain/entities/EmergencyFleet";
import { AMBULANCE_AVAILABILITY_STATUSES } from "@/domain/value-objects/EmergencyRequestValidation";
import { DonutStatusChart } from "@/presentation/components/dashboard/DashboardChart";
import { AmbulanceIcon } from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { ArrowRightIcon } from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/dashboard.module.css";

interface AmbulanceStatusSectionProps {
  fleet: AmbulanceFleetRecord[];
  summary: AmbulanceFleetSummary;
  canManage: boolean;
  className?: string;
  viewAllHref?: string;
  onUpdateAvailability?: (
    ambulanceId: string,
    status: AmbulanceAvailabilityStatus,
    releaseAssignment?: boolean
  ) => Promise<boolean>;
}

function getFleetBadgeClass(status: AmbulanceAvailabilityStatus): string {
  if (status === "Available") return styles.badgeSuccess;
  if (status === "On Duty") return styles.badgeInfo;
  return styles.badgeCritical;
}

/**
 * Shared Ambulance Fleet availability summary and vehicle list for Admin & Receptionist.
 */
export function AmbulanceStatusSection({
  fleet,
  summary,
  canManage,
  className,
  viewAllHref = "#active-emergency-requests",
  onUpdateAvailability,
}: AmbulanceStatusSectionProps) {
  const [busyAmbulanceId, setBusyAmbulanceId] = useState<string | null>(null);

  return (
    <DashboardSection
      title="Ambulance Status"
      className={className}
      headerRight={
        <Link href={viewAllHref} className={styles.viewAllBtn}>
          <span>View All</span>
          <ArrowRightIcon width={14} height={14} />
        </Link>
      }
    >
      <div className={styles.fleetSummaryTop}>
        <DonutStatusChart percentage={summary.availabilityPercentage} />
        <div className={styles.fleetStatsGrid}>
          <div className={styles.fleetMiniStat}>
            <span className={styles.statValue}>{summary.totalAmbulances}</span>
            <span className={styles.statLabel}>Total Fleet</span>
          </div>
          <div className={styles.fleetMiniStat}>
            <span className={styles.statValue}>{summary.availableAmbulances}</span>
            <span className={styles.statLabel}>Available</span>
          </div>
          <div className={styles.fleetMiniStat}>
            <span className={styles.statValue}>{summary.onDutyAmbulances}</span>
            <span className={styles.statLabel}>On Duty</span>
          </div>
          <div className={styles.fleetMiniStat}>
            <span className={styles.statValue}>{summary.outOfServiceAmbulances}</span>
            <span className={styles.statLabel}>Out of Service</span>
          </div>
        </div>
      </div>

      <div className={styles.listStack} style={{ marginTop: "14px" }}>
        {fleet.map((amb) => {
          const isBusy = busyAmbulanceId === amb.ambulanceId;

          return (
            <div key={amb.ambulanceId} className={styles.listRow}>
              <div className={styles.listRowLeft}>
                <span className={`${styles.iconCircle} ${styles.iconCircleSm} ${styles.toneBlue}`}>
                  <AmbulanceIcon width={16} height={16} />
                </span>
                <div>
                  <div className={styles.listPrimary}>{amb.vehicleNumber}</div>
                  <div className={styles.listSecondary}>
                    {amb.currentPatientName
                      ? `Assigned: ${amb.currentPatientName}`
                      : "No active assignment"}
                  </div>
                </div>
              </div>

              <div className={styles.inlineControls}>
                <span
                  className={`${styles.badge} ${getFleetBadgeClass(amb.availabilityStatus)}`}
                >
                  {amb.availabilityStatus}
                </span>

                {canManage && onUpdateAvailability && (
                  <select
                    aria-label={`Update availability for ${amb.vehicleNumber}`}
                    className={styles.filterSelect}
                    disabled={isBusy}
                    value={amb.availabilityStatus}
                    onChange={async (e) => {
                      const nextStatus = e.target.value as AmbulanceAvailabilityStatus;
                      setBusyAmbulanceId(amb.ambulanceId);
                      await onUpdateAvailability(
                        amb.ambulanceId,
                        nextStatus,
                        nextStatus !== "On Duty"
                      );
                      setBusyAmbulanceId(null);
                    }}
                  >
                    {AMBULANCE_AVAILABILITY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </DashboardSection>
  );
}
