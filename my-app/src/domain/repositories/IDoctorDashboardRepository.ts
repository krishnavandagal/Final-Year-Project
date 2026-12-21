import {
  ConsultationItem,
  DoctorAppointmentItem,
  DoctorAssignedPatientItem,
  DoctorOverviewMetrics,
  DoctorReportItem,
} from "@/domain/entities/DashboardEntities";
import { AppointmentStatus, ConsultationStatus } from "@/domain/value-objects/DashboardStatusPolicy";

export interface CreateConsultationInput {
  doctorId: string;
  patientId: string;
  appointmentId?: string | null;
  chiefComplaint: string;
  clinicalNotes?: string | null;
  diagnosis?: string | null;
  treatmentPlan?: string | null;
  status: ConsultationStatus;
}

export interface UpdateConsultationInput {
  consultationId: string;
  doctorId: string;
  clinicalNotes?: string | null;
  diagnosis?: string | null;
  treatmentPlan?: string | null;
  status?: ConsultationStatus;
}

export interface IDoctorDashboardRepository {
  getOverviewMetrics(doctorId: string): Promise<DoctorOverviewMetrics>;
  listAppointments(doctorId: string): Promise<DoctorAppointmentItem[]>;
  updateAppointmentStatus(
    appointmentId: string,
    doctorId: string,
    status: AppointmentStatus,
    notes?: string | null
  ): Promise<DoctorAppointmentItem | null>;
  listAssignedPatients(doctorId: string): Promise<DoctorAssignedPatientItem[]>;
  listConsultations(doctorId: string): Promise<ConsultationItem[]>;
  createConsultation(input: CreateConsultationInput): Promise<ConsultationItem>;
  updateConsultation(input: UpdateConsultationInput): Promise<ConsultationItem | null>;
  listActivityAndReports(doctorId: string): Promise<{
    reports: DoctorReportItem[];
    recentConsultations: ConsultationItem[];
  }>;
}
