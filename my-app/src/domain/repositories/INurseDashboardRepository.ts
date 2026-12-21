import {
  MedicationScheduleItem,
  NurseAssignedPatientItem,
  NurseOverviewMetrics,
  NursingTaskItem,
  PatientCareUpdateItem,
} from "@/domain/entities/DashboardEntities";
import {
  CareUpdateCategory,
  CareUpdateShift,
  CareUpdateStatus,
  MedicationStatus,
  NursingTaskStatus,
} from "@/domain/value-objects/DashboardStatusPolicy";

export interface CreateCareUpdateInput {
  nurseId: string;
  patientId: string;
  admissionId?: string | null;
  shift: CareUpdateShift;
  careCategory: CareUpdateCategory;
  summary: string;
  followUpNeeded: boolean;
}

export interface UpdateCareUpdateInput {
  careUpdateId: string;
  nurseId: string;
  status?: CareUpdateStatus;
  summary?: string;
  followUpNeeded?: boolean;
}

export interface INurseDashboardRepository {
  getOverviewMetrics(nurseId: string): Promise<NurseOverviewMetrics>;
  listAssignedPatients(nurseId: string): Promise<NurseAssignedPatientItem[]>;
  listTasks(nurseId: string): Promise<NursingTaskItem[]>;
  updateTaskStatus(
    taskId: string,
    nurseId: string,
    status: NursingTaskStatus
  ): Promise<NursingTaskItem | null>;
  listMedications(nurseId: string): Promise<MedicationScheduleItem[]>;
  updateMedicationStatus(
    scheduleId: string,
    nurseId: string,
    status: MedicationStatus,
    notes?: string | null
  ): Promise<MedicationScheduleItem | null>;
  listCareUpdates(nurseId: string): Promise<PatientCareUpdateItem[]>;
  createCareUpdate(input: CreateCareUpdateInput): Promise<PatientCareUpdateItem>;
  updateCareUpdate(input: UpdateCareUpdateInput): Promise<PatientCareUpdateItem | null>;
}
