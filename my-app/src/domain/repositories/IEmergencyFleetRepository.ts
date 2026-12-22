import {
  AmbulanceAvailabilityStatus,
  AmbulanceFleetRecord,
  EmergencyRequestRecord,
  EmergencyRequestStatus,
} from "@/domain/entities/EmergencyFleet";
import { SanitizedCreateEmergencyRequest } from "@/domain/value-objects/EmergencyRequestValidation";

export interface CreateEmergencyRequestRepoInput
  extends SanitizedCreateEmergencyRequest {
  requestedByUserId: string;
}

/**
 * Persistence contract for hospital emergency requests and ambulance fleet records.
 */
export interface IEmergencyFleetRepository {
  listEmergencyRequests(): Promise<EmergencyRequestRecord[]>;
  listAmbulanceFleet(): Promise<AmbulanceFleetRecord[]>;
  createEmergencyRequest(
    input: CreateEmergencyRequestRepoInput
  ): Promise<EmergencyRequestRecord>;
  assignAmbulanceToRequest(params: {
    requestId: string;
    ambulanceId: string;
  }): Promise<{ ok: true; request: EmergencyRequestRecord } | { ok: false; reason: string }>;
  updateEmergencyRequestStatus(params: {
    requestId: string;
    status: EmergencyRequestStatus;
  }): Promise<EmergencyRequestRecord | null>;
  updateAmbulanceAvailability(params: {
    ambulanceId: string;
    status: AmbulanceAvailabilityStatus;
    releaseAssignment?: boolean;
  }): Promise<AmbulanceFleetRecord | null>;
}
