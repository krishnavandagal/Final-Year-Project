import { EmergencyRequestRecord } from "@/domain/entities/EmergencyFleet";
import { IEmergencyFleetRepository } from "@/domain/repositories/IEmergencyFleetRepository";
import { DashboardRoleKey } from "@/domain/value-objects/DashboardRole";
import {
  CreateEmergencyRequestInput,
  EmergencyFormFieldErrors,
  validateCreateEmergencyRequest,
} from "@/domain/value-objects/EmergencyRequestValidation";

export interface CreateEmergencyRequestResult {
  success: boolean;
  statusCode: 201 | 400 | 403;
  message: string;
  fieldErrors?: EmergencyFormFieldErrors;
  request?: EmergencyRequestRecord;
}

/**
 * Allows Receptionist or Admin to register a new ambulance emergency request.
 */
export class CreateEmergencyRequestUseCase {
  constructor(private readonly repository: IEmergencyFleetRepository) {}

  public async execute(params: {
    actorUserId: string;
    actorRole: DashboardRoleKey;
    input: CreateEmergencyRequestInput;
  }): Promise<CreateEmergencyRequestResult> {
    if (params.actorRole !== "receptionist" && params.actorRole !== "admin") {
      return {
        success: false,
        statusCode: 403,
        message: "Only Receptionist or Admin staff can register ambulance requests.",
      };
    }

    const validation = validateCreateEmergencyRequest(params.input);
    if (!validation.isValid || !validation.sanitized) {
      return {
        success: false,
        statusCode: 400,
        message: "Please correct the highlighted fields.",
        fieldErrors: validation.fieldErrors,
      };
    }

    const created = await this.repository.createEmergencyRequest({
      ...validation.sanitized,
      requestedByUserId: params.actorUserId,
    });

    return {
      success: true,
      statusCode: 201,
      message: "Ambulance request registered successfully.",
      request: created,
    };
  }
}
