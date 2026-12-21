import {
  AdminOverviewMetrics,
  AmbulanceOverviewMetrics,
  AmbulanceVehicleItem,
  ConsultationItem,
  DepartmentSummaryItem,
  DoctorAppointmentItem,
  DoctorAssignedPatientItem,
  DoctorOverviewMetrics,
  DoctorReportItem,
  EmergencyHandoverItem,
  EmergencyRequestItem,
  HospitalActivityItem,
  HospitalBedItem,
  MedicationScheduleItem,
  NurseAssignedPatientItem,
  NurseOverviewMetrics,
  NursingTaskItem,
  PatientCareUpdateItem,
  PatientCheckinItem,
  PatientRegistrationItem,
  ReceptionistAppointmentItem,
  ReceptionistOverviewMetrics,
  RegistrationTaskItem,
  StaffDirectoryItem,
  SystemNotificationItem,
} from "@/domain/entities/DashboardEntities";

export interface DashboardApiErrorDto {
  success: false;
  code: string;
  message: string;
}

export interface AdminOverviewDto {
  metrics: AdminOverviewMetrics;
  recentActivities: HospitalActivityItem[];
  unreadNotifications: SystemNotificationItem[];
}

export interface DoctorActivityDto {
  reports: DoctorReportItem[];
  recentConsultations: ConsultationItem[];
}

export interface DoctorOverviewDto {
  metrics: DoctorOverviewMetrics;
  upcomingAppointments: DoctorAppointmentItem[];
  assignedPatients: DoctorAssignedPatientItem[];
}

export interface NurseOverviewDto {
  metrics: NurseOverviewMetrics;
  urgentTasks: NursingTaskItem[];
  dueMedications: MedicationScheduleItem[];
}

export interface AmbulanceOverviewDto {
  metrics: AmbulanceOverviewMetrics;
  activeRequests: EmergencyRequestItem[];
  vehicles: AmbulanceVehicleItem[];
}

export interface ReceptionistOverviewDto {
  metrics: ReceptionistOverviewMetrics;
  waitingQueue: PatientCheckinItem[];
  upcomingAppointments: ReceptionistAppointmentItem[];
}

export type {
  AdminOverviewMetrics,
  AmbulanceOverviewMetrics,
  AmbulanceVehicleItem,
  ConsultationItem,
  DepartmentSummaryItem,
  DoctorAppointmentItem,
  DoctorAssignedPatientItem,
  DoctorOverviewMetrics,
  DoctorReportItem,
  EmergencyHandoverItem,
  EmergencyRequestItem,
  HospitalActivityItem,
  HospitalBedItem,
  MedicationScheduleItem,
  NurseAssignedPatientItem,
  NurseOverviewMetrics,
  NursingTaskItem,
  PatientCareUpdateItem,
  PatientCheckinItem,
  PatientRegistrationItem,
  ReceptionistAppointmentItem,
  ReceptionistOverviewMetrics,
  RegistrationTaskItem,
  StaffDirectoryItem,
  SystemNotificationItem,
};
