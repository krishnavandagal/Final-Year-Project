import { DashboardError } from "@/domain/exceptions/DashboardError";
import { IAmbulanceDashboardRepository } from "@/domain/repositories/IAmbulanceDashboardRepository";
import {
  AMBULANCE_STATUSES,
  assertNonEmptyText,
  assertPositiveId,
  assertValidEnum,
  EMERGENCY_REQUEST_STATUSES,
  HANDOVER_STATUSES,
  TRIAGE_LEVELS,
} from "@/domain/value-objects/DashboardStatusPolicy";
import { AmbulanceOverviewDto } from "@/application/dto/DashboardDtos";

export class AmbulanceDashboardUseCases {
  constructor(private readonly repository: IAmbulanceDashboardRepository) {}

  public async getOverview(staffId: string): Promise<AmbulanceOverviewDto> {
    const [metrics, requests, vehicles] = await Promise.all([
      this.repository.getOverviewMetrics(staffId),
      this.repository.listEmergencyRequests(staffId),
      this.repository.listVehicles(staffId),
    ]);

    return {
      metrics,
      activeRequests: requests.filter(
        (r) => r.status !== "Handed Over" && r.status !== "Cancelled"
      ),
      vehicles,
    };
  }

  public listRequests(staffId: string) {
    return this.repository.listEmergencyRequests(staffId);
  }

  public async updateRequestStatus(
    staffId: string,
    payload: { requestId?: unknown; status?: unknown; notes?: unknown }
  ) {
    const requestId = assertPositiveId(payload.requestId, "requestId");
    const status = assertValidEnum(
      payload.status,
      EMERGENCY_REQUEST_STATUSES,
      "emergency request status"
    );
    const notes =
      typeof payload.notes === "string" ? payload.notes.trim() || null : undefined;

    const updated = await this.repository.updateEmergencyRequestStatus(
      requestId,
      staffId,
      status,
      notes
    );
    if (!updated) {
      throw new DashboardError(
        "Emergency request not found for this ambulance unit.",
        404,
        "NOT_FOUND"
      );
    }
    return updated;
  }

  public listVehicles(staffId: string) {
    return this.repository.listVehicles(staffId);
  }

  public async updateVehicleStatus(
    staffId: string,
    payload: {
      ambulanceId?: unknown;
      status?: unknown;
      currentLocation?: unknown;
      notes?: unknown;
    }
  ) {
    const ambulanceId = assertPositiveId(payload.ambulanceId, "ambulanceId");
    const status = assertValidEnum(payload.status, AMBULANCE_STATUSES, "ambulance status");
    const currentLocation =
      typeof payload.currentLocation === "string"
        ? payload.currentLocation.trim() || null
        : undefined;
    const notes =
      typeof payload.notes === "string" ? payload.notes.trim() || null : undefined;

    const updated = await this.repository.updateVehicleStatus(
      ambulanceId,
      staffId,
      status,
      currentLocation,
      notes
    );
    if (!updated) {
      throw new DashboardError(
        "Ambulance vehicle not found or not assigned.",
        404,
        "NOT_FOUND"
      );
    }
    return updated;
  }

  public listHandovers(staffId: string) {
    return this.repository.listHandovers(staffId);
  }

  public createHandover(
    staffId: string,
    payload: {
      requestId?: unknown;
      ambulanceId?: unknown;
      receivingDepartmentId?: unknown;
      triageLevel?: unknown;
      clinicalSummary?: unknown;
      interventionsGiven?: unknown;
    }
  ) {
    const requestId = assertPositiveId(payload.requestId, "requestId");
    const ambulanceId = assertPositiveId(payload.ambulanceId, "ambulanceId");
    const receivingDepartmentId =
      payload.receivingDepartmentId !== undefined && payload.receivingDepartmentId !== null
        ? assertPositiveId(payload.receivingDepartmentId, "receivingDepartmentId")
        : null;
    const triageLevel = payload.triageLevel
      ? assertValidEnum(payload.triageLevel, TRIAGE_LEVELS, "triageLevel")
      : "Urgent";
    const clinicalSummary = assertNonEmptyText(
      payload.clinicalSummary,
      "clinicalSummary",
      2000
    );

    return this.repository.createHandover({
      requestId,
      ambulanceId,
      handedOverBy: staffId,
      receivingDepartmentId,
      triageLevel,
      clinicalSummary,
      interventionsGiven:
        typeof payload.interventionsGiven === "string"
          ? payload.interventionsGiven.trim() || null
          : null,
    });
  }

  public async updateHandoverStatus(
    staffId: string,
    payload: { handoverId?: unknown; handoverStatus?: unknown }
  ) {
    const handoverId = assertPositiveId(payload.handoverId, "handoverId");
    const handoverStatus = assertValidEnum(
      payload.handoverStatus,
      HANDOVER_STATUSES,
      "handoverStatus"
    );
    const updated = await this.repository.updateHandoverStatus(
      handoverId,
      staffId,
      handoverStatus
    );
    if (!updated) {
      throw new DashboardError(
        "Emergency handover record not found.",
        404,
        "NOT_FOUND"
      );
    }
    return updated;
  }
}
