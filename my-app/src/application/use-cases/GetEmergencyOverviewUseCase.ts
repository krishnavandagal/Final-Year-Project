import {
  AmbulanceFleetRecord,
  AmbulanceFleetSummary,
  computeFleetSummary,
  EmergencyRequestRecord,
} from "@/domain/entities/EmergencyFleet";
import { IEmergencyFleetRepository } from "@/domain/repositories/IEmergencyFleetRepository";

export interface EmergencyOverviewDto {
  requests: EmergencyRequestRecord[];
  fleet: AmbulanceFleetRecord[];
  summary: AmbulanceFleetSummary;
}

/**
 * Retrieves shared emergency requests and ambulance fleet status from PostgreSQL.
 */
export class GetEmergencyOverviewUseCase {
  constructor(private readonly repository: IEmergencyFleetRepository) {}

  public async execute(): Promise<EmergencyOverviewDto> {
    const [requests, fleet] = await Promise.all([
      this.repository.listEmergencyRequests(),
      this.repository.listAmbulanceFleet(),
    ]);

    return {
      requests,
      fleet,
      summary: computeFleetSummary(fleet),
    };
  }
}
