"use client";

import { useState } from "react";
import {
  AmbulanceFleetRecord,
  EmergencyRequestRecord,
  EmergencyRequestStatus,
} from "@/domain/entities/EmergencyFleet";
import { EMERGENCY_STATUSES } from "@/domain/value-objects/EmergencyRequestValidation";
import { AmbulanceIcon } from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import styles from "@/presentation/styles/dashboard.module.css";

interface ActiveEmergencyRequestsSectionProps {
  requests: EmergencyRequestRecord[];
  fleet: AmbulanceFleetRecord[];
  canManage: boolean;
  onAssignAmbulance?: (requestId: string, ambulanceId: string) => Promise<boolean>;
  onUpdateStatus?: (
    requestId: string,
    status: EmergencyRequestStatus
  ) => Promise<boolean>;
  onOpenRegisterForm?: () => void;
}

function formatRequestTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getPriorityBadgeClass(priority: EmergencyRequestRecord["priority"]): string {
  if (priority === "Critical") return styles.badgeCritical;
  if (priority === "High") return styles.badgeWarning;
  return styles.badgeInfo;
}

function getStatusBadgeClass(status: EmergencyRequestStatus): string {
  if (status === "Pending") return styles.badgeWarning;
  if (status === "Assigned" || status === "In Transit") return styles.badgeCyan;
  if (status === "Completed") return styles.badgeSuccess;
  return styles.badgeCritical;
}

/**
 * Shared Active Emergency Requests table/list for Admin and Receptionist dashboards.
 */
export function ActiveEmergencyRequestsSection({
  requests,
  fleet,
  canManage,
  onAssignAmbulance,
  onUpdateStatus,
  onOpenRegisterForm,
}: ActiveEmergencyRequestsSectionProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const availableAmbulances = fleet.filter(
    (amb) => amb.availabilityStatus === "Available"
  );

  const activeCount = requests.filter(
    (r) => r.requestStatus !== "Completed" && r.requestStatus !== "Cancelled"
  ).length;

  return (
    <DashboardSection
      title="Active Emergency Requests"
      badgeCount={activeCount}
      headerRight={
        onOpenRegisterForm ? (
          <button
            type="button"
            className={styles.primaryActionBtn}
            onClick={onOpenRegisterForm}
          >
            <AmbulanceIcon width={15} height={15} />
            <span>Register Ambulance Request</span>
          </button>
        ) : undefined
      }
    >
      {requests.length === 0 ? (
        <p className={styles.listSecondary}>No emergency requests recorded.</p>
      ) : (
        <div className={styles.emergencyTableWrap}>
          <table className={styles.emergencyTable}>
            <thead>
              <tr>
                <th className={styles.colPatient}>Patient</th>
                <th className={styles.colType}>Type &amp; Priority</th>
                <th className={styles.colRoute}>Pickup → Destination</th>
                <th className={styles.colRequested}>Requested</th>
                <th className={styles.colStatus}>Status</th>
                {canManage && <th className={styles.colActions}>Dispatch &amp; Actions</th>}
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => {
                const isBusy = busyId === req.requestId;
                const canAssign =
                  req.requestStatus !== "Completed" &&
                  req.requestStatus !== "Cancelled";

                return (
                  <tr key={req.requestId}>
                    <td data-label="Patient">
                      <div className={styles.emergencyCellContent}>
                        <div className={styles.listPrimary}>{req.patientName}</div>
                        <div className={styles.listSecondary}>
                          {req.patientIdentifier ? `ID: ${req.patientIdentifier} · ` : ""}
                          {req.contactNumber}
                        </div>
                      </div>
                    </td>
                    <td data-label="Type & Priority">
                      <div className={styles.emergencyTypeWrap}>
                        <span className={styles.listPrimary}>{req.emergencyType}</span>
                        <span className={`${styles.badge} ${getPriorityBadgeClass(req.priority)}`}>
                          {req.priority}
                        </span>
                      </div>
                    </td>
                    <td data-label="Pickup → Destination">
                      <div className={styles.emergencyCellContent}>
                        <div className={styles.listPrimary}>{req.pickupLocation}</div>
                        <div className={styles.listSecondary}>→ {req.hospitalDestination}</div>
                      </div>
                    </td>
                    <td data-label="Requested">
                      <span className={styles.emergencyTimeText}>
                        {formatRequestTime(req.requestedAt)}
                      </span>
                    </td>
                    <td data-label="Status">
                      <div className={styles.emergencyCellContent}>
                        <span className={`${styles.badge} ${getStatusBadgeClass(req.requestStatus)}`}>
                          {req.requestStatus}
                        </span>
                        {req.assignedVehicleNumber && (
                          <div className={styles.listSecondary} style={{ marginTop: "4px" }}>
                            Unit: {req.assignedVehicleNumber}
                          </div>
                        )}
                      </div>
                    </td>
                    {canManage && (
                      <td data-label="Dispatch & Actions">
                        <div className={styles.emergencyActionControls}>
                          {canAssign && (
                            <select
                              aria-label={`Assign ambulance for ${req.patientName}`}
                              className={styles.emergencySelect}
                              disabled={isBusy || availableAmbulances.length === 0}
                              value={req.assignedAmbulanceId ?? ""}
                              onChange={async (e) => {
                                const ambId = e.target.value;
                                if (!ambId || !onAssignAmbulance) return;
                                setBusyId(req.requestId);
                                await onAssignAmbulance(req.requestId, ambId);
                                setBusyId(null);
                              }}
                            >
                              <option value="">
                                {req.assignedVehicleNumber
                                  ? `Reassign (${req.assignedVehicleNumber})`
                                  : availableAmbulances.length > 0
                                    ? "Assign Ambulance..."
                                    : "No Unit Available"}
                              </option>
                              {availableAmbulances.map((amb) => (
                                <option key={amb.ambulanceId} value={amb.ambulanceId}>
                                  {amb.vehicleNumber}
                                </option>
                              ))}
                            </select>
                          )}

                          <select
                            aria-label={`Update status for ${req.patientName}`}
                            className={styles.emergencySelect}
                            disabled={isBusy}
                            value={req.requestStatus}
                            onChange={async (e) => {
                              if (!onUpdateStatus) return;
                              setBusyId(req.requestId);
                              await onUpdateStatus(
                                req.requestId,
                                e.target.value as EmergencyRequestStatus
                              );
                              setBusyId(null);
                            }}
                          >
                            {EMERGENCY_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </DashboardSection>
  );
}
