export type EmergencyType = "Accident" | "Cardiac" | "Medical" | "Other";
export type EmergencyPriority = "Critical" | "High" | "Medium";
export type EmergencyRequestStatus =
  | "Pending"
  | "Assigned"
  | "In Transit"
  | "Completed"
  | "Cancelled";

export type AmbulanceAvailabilityStatus =
  | "Available"
  | "On Duty"
  | "Out of Service";

export interface EmergencyRequestRecord {
  requestId: string;
  patientName: string;
  patientIdentifier: string | null;
  contactNumber: string;
  emergencyType: EmergencyType;
  priority: EmergencyPriority;
  emergencyDetails: string | null;
  pickupLocation: string;
  hospitalDestination: string;
  additionalInstructions: string | null;
  requestStatus: EmergencyRequestStatus;
  assignedAmbulanceId: string | null;
  assignedVehicleNumber: string | null;
  requestedBy: string;
  requestedByName: string;
  requestedAt: string;
  completedAt: string | null;
}

export interface AmbulanceFleetRecord {
  ambulanceId: string;
  vehicleNumber: string;
  availabilityStatus: AmbulanceAvailabilityStatus;
  currentAssignmentId: string | null;
  currentPatientName: string | null;
  updatedAt: string;
}

export interface AmbulanceFleetSummary {
  totalAmbulances: number;
  availableAmbulances: number;
  onDutyAmbulances: number;
  outOfServiceAmbulances: number;
  availabilityPercentage: number;
  readyForDispatch: boolean;
}

export function computeFleetSummary(
  fleet: AmbulanceFleetRecord[]
): AmbulanceFleetSummary {
  const totalAmbulances = fleet.length;
  const availableAmbulances = fleet.filter(
    (item) => item.availabilityStatus === "Available"
  ).length;
  const onDutyAmbulances = fleet.filter(
    (item) => item.availabilityStatus === "On Duty"
  ).length;
  const outOfServiceAmbulances = fleet.filter(
    (item) => item.availabilityStatus === "Out of Service"
  ).length;

  const availabilityPercentage =
    totalAmbulances > 0
      ? Math.round((availableAmbulances / totalAmbulances) * 100)
      : 0;

  return {
    totalAmbulances,
    availableAmbulances,
    onDutyAmbulances,
    outOfServiceAmbulances,
    availabilityPercentage,
    readyForDispatch: availableAmbulances > 0,
  };
}
