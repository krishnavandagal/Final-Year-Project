import {
  PatientCheckinItem,
  PatientRegistrationItem,
  ReceptionistAppointmentItem,
  ReceptionistOverviewMetrics,
  RegistrationTaskItem,
} from "@/domain/entities/DashboardEntities";
import {
  AppointmentStatus,
  AppointmentVisitType,
  QueuePriority,
  QueueStatus,
  RegistrationTaskPriority,
  RegistrationTaskStatus,
  RegistrationTaskType,
} from "@/domain/value-objects/DashboardStatusPolicy";

export interface CreatePatientRegistrationInput {
  registeredBy: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  bloodGroup?: string | null;
  allergies?: string | null;
}

export interface CreateCheckinInput {
  checkedInBy: string;
  patientId: string;
  appointmentId?: string | null;
  departmentId: string;
  assignedDoctorId?: string | null;
  visitReason: string;
  priority: QueuePriority;
}

export interface CreateReceptionistAppointmentInput {
  createdBy: string;
  patientId: string;
  doctorId: string;
  departmentId: string;
  scheduledStart: string;
  scheduledEnd?: string | null;
  visitType: AppointmentVisitType;
  reason: string;
}

export interface CreateRegistrationTaskInput {
  assignedTo: string;
  patientId?: string | null;
  taskTitle: string;
  taskType: RegistrationTaskType;
  description?: string | null;
  priority: RegistrationTaskPriority;
  dueAt?: string | null;
}

export interface IReceptionistDashboardRepository {
  getOverviewMetrics(): Promise<ReceptionistOverviewMetrics>;
  listAppointments(): Promise<ReceptionistAppointmentItem[]>;
  createAppointment(
    input: CreateReceptionistAppointmentInput
  ): Promise<ReceptionistAppointmentItem>;
  updateAppointmentStatus(
    appointmentId: string,
    status: AppointmentStatus,
    actorUserId: string
  ): Promise<ReceptionistAppointmentItem | null>;
  listQueue(): Promise<PatientCheckinItem[]>;
  createCheckin(input: CreateCheckinInput): Promise<PatientCheckinItem>;
  updateQueueStatus(
    checkinId: string,
    queueStatus: QueueStatus,
    actorUserId: string
  ): Promise<PatientCheckinItem | null>;
  listRegistrations(): Promise<PatientRegistrationItem[]>;
  registerPatient(
    input: CreatePatientRegistrationInput
  ): Promise<PatientRegistrationItem>;
  listTasks(): Promise<RegistrationTaskItem[]>;
  createTask(input: CreateRegistrationTaskInput): Promise<RegistrationTaskItem>;
  updateTaskStatus(
    taskId: string,
    status: RegistrationTaskStatus,
    actorUserId: string
  ): Promise<RegistrationTaskItem | null>;
  deleteTask(taskId: string): Promise<boolean>;
}
