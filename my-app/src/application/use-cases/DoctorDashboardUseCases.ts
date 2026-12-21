import { DashboardError } from "@/domain/exceptions/DashboardError";
import { IDoctorDashboardRepository } from "@/domain/repositories/IDoctorDashboardRepository";
import {
  APPOINTMENT_STATUSES,
  assertNonEmptyText,
  assertPositiveId,
  assertValidEnum,
  CONSULTATION_STATUSES,
} from "@/domain/value-objects/DashboardStatusPolicy";
import { DoctorActivityDto, DoctorOverviewDto } from "@/application/dto/DashboardDtos";

export class DoctorDashboardUseCases {
  constructor(private readonly repository: IDoctorDashboardRepository) {}

  public async getOverview(doctorId: string): Promise<DoctorOverviewDto> {
    const [metrics, appointments, assignedPatients] = await Promise.all([
      this.repository.getOverviewMetrics(doctorId),
      this.repository.listAppointments(doctorId),
      this.repository.listAssignedPatients(doctorId),
    ]);

    return {
      metrics,
      upcomingAppointments: appointments.slice(0, 10),
      assignedPatients: assignedPatients.slice(0, 10),
    };
  }

  public listAppointments(doctorId: string) {
    return this.repository.listAppointments(doctorId);
  }

  public async updateAppointmentStatus(
    doctorId: string,
    payload: { appointmentId?: unknown; status?: unknown; notes?: unknown }
  ) {
    const appointmentId = assertPositiveId(payload.appointmentId, "appointmentId");
    const status = assertValidEnum(payload.status, APPOINTMENT_STATUSES, "appointment status");
    const notes =
      typeof payload.notes === "string" ? payload.notes.trim() || null : undefined;

    const updated = await this.repository.updateAppointmentStatus(
      appointmentId,
      doctorId,
      status,
      notes
    );
    if (!updated) {
      throw new DashboardError(
        "Appointment not found for this doctor.",
        404,
        "NOT_FOUND"
      );
    }
    return updated;
  }

  public listPatients(doctorId: string) {
    return this.repository.listAssignedPatients(doctorId);
  }

  public listConsultations(doctorId: string) {
    return this.repository.listConsultations(doctorId);
  }

  public createConsultation(
    doctorId: string,
    payload: {
      patientId?: unknown;
      appointmentId?: unknown;
      chiefComplaint?: unknown;
      clinicalNotes?: unknown;
      diagnosis?: unknown;
      treatmentPlan?: unknown;
      status?: unknown;
    }
  ) {
    const patientId = assertPositiveId(payload.patientId, "patientId");
    const appointmentId =
      payload.appointmentId !== undefined && payload.appointmentId !== null
        ? assertPositiveId(payload.appointmentId, "appointmentId")
        : null;
    const chiefComplaint = assertNonEmptyText(
      payload.chiefComplaint,
      "chiefComplaint",
      1000
    );
    const status = payload.status
      ? assertValidEnum(payload.status, CONSULTATION_STATUSES, "consultation status")
      : "In Progress";

    return this.repository.createConsultation({
      doctorId,
      patientId,
      appointmentId,
      chiefComplaint,
      clinicalNotes:
        typeof payload.clinicalNotes === "string" ? payload.clinicalNotes.trim() || null : null,
      diagnosis:
        typeof payload.diagnosis === "string" ? payload.diagnosis.trim() || null : null,
      treatmentPlan:
        typeof payload.treatmentPlan === "string" ? payload.treatmentPlan.trim() || null : null,
      status,
    });
  }

  public async updateConsultation(
    doctorId: string,
    payload: {
      consultationId?: unknown;
      clinicalNotes?: unknown;
      diagnosis?: unknown;
      treatmentPlan?: unknown;
      status?: unknown;
    }
  ) {
    const consultationId = assertPositiveId(payload.consultationId, "consultationId");
    const status =
      payload.status !== undefined
        ? assertValidEnum(payload.status, CONSULTATION_STATUSES, "consultation status")
        : undefined;

    const updated = await this.repository.updateConsultation({
      consultationId,
      doctorId,
      clinicalNotes:
        typeof payload.clinicalNotes === "string" ? payload.clinicalNotes.trim() : undefined,
      diagnosis:
        typeof payload.diagnosis === "string" ? payload.diagnosis.trim() : undefined,
      treatmentPlan:
        typeof payload.treatmentPlan === "string" ? payload.treatmentPlan.trim() : undefined,
      status,
    });

    if (!updated) {
      throw new DashboardError(
        "Consultation not found for this doctor.",
        404,
        "NOT_FOUND"
      );
    }
    return updated;
  }

  public getActivity(doctorId: string): Promise<DoctorActivityDto> {
    return this.repository.listActivityAndReports(doctorId);
  }
}
