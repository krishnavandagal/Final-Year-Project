import {
  AmbulanceAvailabilityStatus,
  AmbulanceFleetRecord,
} from "@/domain/entities/EmergencyFleet";
import { IEmergencyFleetRepository } from "@/domain/repositories/IEmergencyFleetRepository";
import { DashboardRoleKey } from "@/domain/value-objects/DashboardRole";
import { AMBULANCE_AVAILABILITY_STATUSES } from "@/domain/value-objects/EmergencyRequestValidation";

export interface UpdateAmbulanceAvailabilityResult {
  success: boolean;
  statusCode: 200 | 400 | 403 | 404;
  message: string;
  ambulance?: AmbulanceFleetRecord;
}

/**
 * Admin-only use case for updating ambulance fleet availability and releasing completed assignments.
 */
export class UpdateAmbulanceAvailabilityUseCase {
  constructor(private readonly repository: IEmergencyFleetRepository) {}

  public async execute(params: {
    actorRole: DashboardRoleKey;
    ambulanceId: string;
    status: string;
    releaseAssignment?: boolean;
  }): Promise<UpdateAmbulanceAvailabilityResult> {
    if (params.actorRole !== "admin") {
      return {
        success: false,
        statusCode: 403,
        message: "Only administrators can manage ambulance fleet availability.",
      };
    }

    if (!/^\d+$/.test(params.ambulanceId)) {
      return {
        success: false,
        statusCode: 400,
        message: "Valid ambulanceId is required.",
      };
    }

    if (
      !AMBULANCE_AVAILABILITY_STATUSES.includes(
        params.status as AmbulanceAvailabilityStatus
      )
    ) {
      return {
        success: false,
        statusCode: 400,
        message: "Invalid ambulance availability status.",
      };
    }

    const updated = await this.repository.updateAmbulanceAvailability({
      ambulanceId: params.ambulanceId,
      status: params.status as AmbulanceAvailabilityStatus,
      releaseAssignment: params.releaseAssignment,
    });

    if (!updated) {
      return {
        success: false,
        statusCode: 404,
        message: "Ambulance record not found.",
      };
    }

    return {
      success: true,
      statusCode: 200,
      message: `Ambulance ${updated.vehicleNumber} marked as ${updated.availabilityStatus}.`,
      ambulance: updated,
    };
  }
}
