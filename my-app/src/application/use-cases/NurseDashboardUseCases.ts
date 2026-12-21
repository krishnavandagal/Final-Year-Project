import { DashboardError } from "@/domain/exceptions/DashboardError";
import { INurseDashboardRepository } from "@/domain/repositories/INurseDashboardRepository";
import {
  assertNonEmptyText,
  assertPositiveId,
  assertValidEnum,
  CARE_UPDATE_CATEGORIES,
  CARE_UPDATE_SHIFTS,
  CARE_UPDATE_STATUSES,
  MEDICATION_STATUSES,
  NURSING_TASK_STATUSES,
} from "@/domain/value-objects/DashboardStatusPolicy";
import { NurseOverviewDto } from "@/application/dto/DashboardDtos";

export class NurseDashboardUseCases {
  constructor(private readonly repository: INurseDashboardRepository) {}

  public async getOverview(nurseId: string): Promise<NurseOverviewDto> {
    const [metrics, tasks, medications] = await Promise.all([
      this.repository.getOverviewMetrics(nurseId),
      this.repository.listTasks(nurseId),
      this.repository.listMedications(nurseId),
    ]);

    return {
      metrics,
      urgentTasks: tasks.filter((t) => t.status !== "Completed" && t.status !== "Cancelled"),
      dueMedications: medications.filter(
        (m) => m.status === "Due" || m.status === "Scheduled"
      ),
    };
  }

  public listPatients(nurseId: string) {
    return this.repository.listAssignedPatients(nurseId);
  }

  public listTasks(nurseId: string) {
    return this.repository.listTasks(nurseId);
  }

  public async updateTaskStatus(
    nurseId: string,
    payload: { taskId?: unknown; status?: unknown }
  ) {
    const taskId = assertPositiveId(payload.taskId, "taskId");
    const status = assertValidEnum(payload.status, NURSING_TASK_STATUSES, "task status");
    const updated = await this.repository.updateTaskStatus(taskId, nurseId, status);
    if (!updated) {
      throw new DashboardError(
        "Nursing task not found for this nurse.",
        404,
        "NOT_FOUND"
      );
    }
    return updated;
  }

  public listMedications(nurseId: string) {
    return this.repository.listMedications(nurseId);
  }

  public async updateMedicationStatus(
    nurseId: string,
    payload: { scheduleId?: unknown; status?: unknown; notes?: unknown }
  ) {
    const scheduleId = assertPositiveId(payload.scheduleId, "scheduleId");
    const status = assertValidEnum(
      payload.status,
      MEDICATION_STATUSES,
      "medication status"
    );
    const notes =
      typeof payload.notes === "string" ? payload.notes.trim() || null : undefined;

    const updated = await this.repository.updateMedicationStatus(
      scheduleId,
      nurseId,
      status,
      notes
    );
    if (!updated) {
      throw new DashboardError(
        "Medication schedule entry not found for this nurse.",
        404,
        "NOT_FOUND"
      );
    }
    return updated;
  }

  public listCareUpdates(nurseId: string) {
    return this.repository.listCareUpdates(nurseId);
  }

  public createCareUpdate(
    nurseId: string,
    payload: {
      patientId?: unknown;
      admissionId?: unknown;
      shift?: unknown;
      careCategory?: unknown;
      summary?: unknown;
      followUpNeeded?: unknown;
    }
  ) {
    const patientId = assertPositiveId(payload.patientId, "patientId");
    const admissionId =
      payload.admissionId !== undefined && payload.admissionId !== null
        ? assertPositiveId(payload.admissionId, "admissionId")
        : null;
    const shift = payload.shift
      ? assertValidEnum(payload.shift, CARE_UPDATE_SHIFTS, "shift")
      : "Morning";
    const careCategory = payload.careCategory
      ? assertValidEnum(payload.careCategory, CARE_UPDATE_CATEGORIES, "careCategory")
      : "Progress Note";
    const summary = assertNonEmptyText(payload.summary, "summary", 2000);
    const followUpNeeded = Boolean(payload.followUpNeeded);

    return this.repository.createCareUpdate({
      nurseId,
      patientId,
      admissionId,
      shift,
      careCategory,
      summary,
      followUpNeeded,
    });
  }

  public async updateCareUpdate(
    nurseId: string,
    payload: {
      careUpdateId?: unknown;
      status?: unknown;
      summary?: unknown;
      followUpNeeded?: unknown;
    }
  ) {
    const careUpdateId = assertPositiveId(payload.careUpdateId, "careUpdateId");
    const status =
      payload.status !== undefined
        ? assertValidEnum(payload.status, CARE_UPDATE_STATUSES, "care update status")
        : undefined;
    const summary =
      payload.summary !== undefined
        ? assertNonEmptyText(payload.summary, "summary", 2000)
        : undefined;
    const followUpNeeded =
      payload.followUpNeeded !== undefined ? Boolean(payload.followUpNeeded) : undefined;

    const updated = await this.repository.updateCareUpdate({
      careUpdateId,
      nurseId,
      status,
      summary,
      followUpNeeded,
    });
    if (!updated) {
      throw new DashboardError(
        "Care update not found for this nurse.",
        404,
        "NOT_FOUND"
      );
    }
    return updated;
  }
}
