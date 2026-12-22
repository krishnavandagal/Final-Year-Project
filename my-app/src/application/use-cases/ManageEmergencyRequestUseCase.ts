import {
  EmergencyRequestRecord,
  EmergencyRequestStatus,
} from "@/domain/entities/EmergencyFleet";
import { IEmergencyFleetRepository } from "@/domain/repositories/IEmergencyFleetRepository";
import { DashboardRoleKey } from "@/domain/value-objects/DashboardRole";
import { EMERGENCY_STATUSES } from "@/domain/value-objects/EmergencyRequestValidation";

export interface ManageEmergencyRequestResult {
  success: boolean;
  statusCode: 200 | 400 | 403 | 404 | 409;
  message: string;
  request?: EmergencyRequestRecord;
}

/**
 * Admin-only use case for assigning an available ambulance or updating request status.
 * Closing/completing a request does not auto-release the ambulance; Admin releases it explicitly.
 */
export class ManageEmergencyRequestUseCase {
  constructor(private readonly repository: IEmergencyFleetRepository) {}

  public async assignAmbulance(params: {
    actorRole: DashboardRoleKey;
    requestId: string;
    ambulanceId: string;
  }): Promise<ManageEmergencyRequestResult> {
    if (params.actorRole !== "admin") {
      return {
        success: false,
        statusCode: 403,
        message: "Only administrators can assign ambulances.",
      };
    }

    if (!/^\d+$/.test(params.requestId) || !/^\d+$/.test(params.ambulanceId)) {
      return {
        success: false,
        statusCode: 400,
        message: "Valid requestId and ambulanceId are required.",
      };
    }

    const result = await this.repository.assignAmbulanceToRequest({
      requestId: params.requestId,
      ambulanceId: params.ambulanceId,
    });

    if (!result.ok) {
      return {
        success: false,
        statusCode: 409,
        message: result.reason,
      };
    }

    return {
      success: true,
      statusCode: 200,
      message: "Ambulance assigned and marked On Duty.",
      request: result.request,
    };
  }

  public async updateStatus(params: {
    actorRole: DashboardRoleKey;
    requestId: string;
    status: string;
  }): Promise<ManageEmergencyRequestResult> {
    if (params.actorRole !== "admin") {
      return {
        success: false,
        statusCode: 403,
        message: "Only administrators can update emergency request status.",
      };
    }

    if (!/^\d+$/.test(params.requestId)) {
      return {
        success: false,
        statusCode: 400,
        message: "Valid requestId is required.",
      };
    }

    if (!EMERGENCY_STATUSES.includes(params.status as EmergencyRequestStatus)) {
      return {
        success: false,
        statusCode: 400,
        message: "Invalid emergency request status.",
      };
    }

    const updated = await this.repository.updateEmergencyRequestStatus({
      requestId: params.requestId,
      status: params.status as EmergencyRequestStatus,
    });

    if (!updated) {
      return {
        success: false,
        statusCode: 404,
        message: "Emergency request not found.",
      };
    }

    return {
      success: true,
      statusCode: 200,
      message: `Request status updated to ${updated.requestStatus}.`,
      request: updated,
    };
  }
}
