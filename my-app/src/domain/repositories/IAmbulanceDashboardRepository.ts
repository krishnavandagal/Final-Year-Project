import {
  AmbulanceOverviewMetrics,
  AmbulanceVehicleItem,
  EmergencyHandoverItem,
  EmergencyRequestItem,
} from "@/domain/entities/DashboardEntities";
import {
  AmbulanceStatus,
  EmergencyRequestStatus,
  HandoverStatus,
  TriageLevel,
} from "@/domain/value-objects/DashboardStatusPolicy";

export interface CreateHandoverInput {
  requestId: string;
  ambulanceId: string;
  handedOverBy: string;
  receivingDepartmentId?: string | null;
  triageLevel: TriageLevel;
  clinicalSummary: string;
  interventionsGiven?: string | null;
}

export interface IAmbulanceDashboardRepository {
  getOverviewMetrics(staffId: string): Promise<AmbulanceOverviewMetrics>;
  listEmergencyRequests(staffId: string): Promise<EmergencyRequestItem[]>;
  updateEmergencyRequestStatus(
    requestId: string,
    staffId: string,
    status: EmergencyRequestStatus,
    notes?: string | null
  ): Promise<EmergencyRequestItem | null>;
  listVehicles(staffId: string): Promise<AmbulanceVehicleItem[]>;
  updateVehicleStatus(
    ambulanceId: string,
    staffId: string,
    status: AmbulanceStatus,
    currentLocation?: string | null,
    notes?: string | null
  ): Promise<AmbulanceVehicleItem | null>;
  listHandovers(staffId: string): Promise<EmergencyHandoverItem[]>;
  createHandover(input: CreateHandoverInput): Promise<EmergencyHandoverItem>;
  updateHandoverStatus(
    handoverId: string,
    staffId: string,
    handoverStatus: HandoverStatus
  ): Promise<EmergencyHandoverItem | null>;
}
