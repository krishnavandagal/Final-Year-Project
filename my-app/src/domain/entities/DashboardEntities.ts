import {
  AmbulanceStatus,
  AppointmentStatus,
  AppointmentVisitType,
  BedStatus,
  CareUpdateCategory,
  CareUpdateShift,
  CareUpdateStatus,
  ConsultationStatus,
  EmergencyRequestStatus,
  HandoverStatus,
  MedicationStatus,
  NursingTaskStatus,
  QueuePriority,
  QueueStatus,
  RegistrationTaskPriority,
  RegistrationTaskStatus,
  RegistrationTaskType,
  TriageLevel,
} from "@/domain/value-objects/DashboardStatusPolicy";

// ============================================================================
// ADMIN DOMAIN ENTITIES
// ============================================================================

export interface AdminOverviewMetrics {
  totalStaff: number;
  activeStaff: number;
  totalDepartments: number;
  totalPatients: number;
  activeAdmissions: number;
  totalBeds: number;
  availableBeds: number;
  occupiedBeds: number;
  unreadNotifications: number;
  activeEmergencies: number;
}

export interface HospitalActivityItem {
  activityId: string;
  actorUserId: string | null;
  actorName: string | null;
  departmentId: string | null;
  departmentName: string | null;
  activityType: string;
  title: string;
  description: string;
  severity: string;
  entityType: string | null;
  entityId: string | null;
  createdAt: string;
}

export interface SystemNotificationItem {
  notificationId: string;
  targetRoleId: string | null;
  targetRoleName: string | null;
  targetUserId: string | null;
  title: string;
  message: string;
  severity: string;
  category: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface StaffDirectoryItem {
  userId: string;
  employeeId: string;
  fullName: string;
  email: string;
  roleName: string;
  departmentId: string;
  departmentName: string;
  phone: string | null;
  designation: string | null;
  qualification: string | null;
  shiftStatus: string;
  isActive: boolean;
  joiningDate: string | null;
}

export interface DepartmentSummaryItem {
  departmentId: string;
  departmentCode: string | null;
  departmentName: string;
  description: string | null;
  headUserId: string | null;
  headName: string | null;
  staffCount: number;
  bedCount: number;
  isActive: boolean;
}

export interface HospitalBedItem {
  bedId: string;
  wardName: string;
  roomNumber: string;
  bedNumber: string;
  bedType: string;
  status: BedStatus;
  departmentId: string | null;
  departmentName: string | null;
  assignedPatientId: string | null;
  assignedPatientName: string | null;
  updatedAt: string;
}

// ============================================================================
// DOCTOR DOMAIN ENTITIES
// ============================================================================

export interface DoctorOverviewMetrics {
  todayAppointments: number;
  pendingConsultations: number;
  assignedPatients: number;
  criticalPatients: number;
  completedReports: number;
}

export interface DoctorAppointmentItem {
  appointmentId: string;
  appointmentCode: string;
  patientId: string;
  patientNumber: string;
  patientName: string;
  departmentName: string;
  scheduledStart: string;
  scheduledEnd: string | null;
  visitType: AppointmentVisitType;
  reason: string;
  status: AppointmentStatus;
  notes: string | null;
}

export interface DoctorAssignedPatientItem {
  assignmentId: string;
  patientId: string;
  patientNumber: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string | null;
  allergies: string | null;
  departmentName: string | null;
  carePriority: string;
  assignmentStatus: string;
  wardName: string | null;
  bedNumber: string | null;
  assignedAt: string;
}

export interface ConsultationItem {
  consultationId: string;
  appointmentId: string | null;
  patientId: string;
  patientNumber: string;
  patientName: string;
  departmentName: string | null;
  chiefComplaint: string;
  clinicalNotes: string | null;
  diagnosis: string | null;
  treatmentPlan: string | null;
  status: ConsultationStatus;
  consultedAt: string;
  updatedAt: string;
}

export interface DoctorReportItem {
  reportId: string;
  patientId: string;
  patientNumber: string;
  patientName: string;
  consultationId: string | null;
  reportTitle: string;
  reportType: string;
  summary: string;
  status: string;
  createdAt: string;
}

// ============================================================================
// NURSE DOMAIN ENTITIES (NO VITALS)
// ============================================================================

export interface NurseOverviewMetrics {
  assignedPatients: number;
  pendingTasks: number;
  dueMedications: number;
  openCareUpdates: number;
}

export interface NurseAssignedPatientItem {
  patientId: string;
  patientNumber: string;
  fullName: string;
  gender: string;
  bloodGroup: string | null;
  allergies: string | null;
  admissionId: string | null;
  admissionReason: string | null;
  wardName: string | null;
  roomNumber: string | null;
  bedNumber: string | null;
  pendingTaskCount: number;
  dueMedicationCount: number;
}

export interface NursingTaskItem {
  taskId: string;
  patientId: string;
  patientNumber: string;
  patientName: string;
  admissionId: string | null;
  departmentName: string | null;
  taskTitle: string;
  taskCategory: string;
  description: string | null;
  priority: string;
  status: NursingTaskStatus;
  dueAt: string;
  completedAt: string | null;
  updatedAt: string;
}

export interface MedicationScheduleItem {
  scheduleId: string;
  patientId: string;
  patientNumber: string;
  patientName: string;
  prescribedByName: string | null;
  medicationName: string;
  dosage: string;
  route: string;
  frequency: string;
  scheduledAt: string;
  administeredAt: string | null;
  status: MedicationStatus;
  notes: string | null;
}

export interface PatientCareUpdateItem {
  careUpdateId: string;
  patientId: string;
  patientNumber: string;
  patientName: string;
  admissionId: string | null;
  nurseId: string;
  nurseName: string;
  shift: CareUpdateShift;
  careCategory: CareUpdateCategory;
  summary: string;
  followUpNeeded: boolean;
  status: CareUpdateStatus;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// AMBULANCE DOMAIN ENTITIES
// ============================================================================

export interface AmbulanceOverviewMetrics {
  activeRequests: number;
  criticalRequests: number;
  availableVehicles: number;
  activeVehicles: number;
  pendingHandovers: number;
}

export interface EmergencyRequestItem {
  requestId: string;
  requestCode: string;
  patientId: string | null;
  patientName: string;
  callerPhone: string | null;
  pickupLocation: string;
  destinationDepartmentId: string | null;
  destinationDepartmentName: string | null;
  assignedAmbulanceId: string | null;
  assignedCallSign: string | null;
  incidentType: string;
  priority: string;
  status: EmergencyRequestStatus;
  notes: string | null;
  requestedAt: string;
  dispatchedAt: string | null;
  completedAt: string | null;
}

export interface AmbulanceVehicleItem {
  ambulanceId: string;
  vehicleNumber: string;
  callSign: string;
  vehicleType: string;
  assignedStaffId: string | null;
  assignedStaffName: string | null;
  departmentName: string | null;
  status: AmbulanceStatus;
  currentLocation: string | null;
  lastUpdatedAt: string;
}

export interface EmergencyHandoverItem {
  handoverId: string;
  requestId: string;
  requestCode: string;
  ambulanceId: string;
  callSign: string;
  patientId: string | null;
  patientName: string;
  receivingDepartmentName: string | null;
  triageLevel: TriageLevel;
  clinicalSummary: string;
  interventionsGiven: string | null;
  handoverStatus: HandoverStatus;
  handedOverAt: string;
  acceptedAt: string | null;
}

// ============================================================================
// RECEPTIONIST DOMAIN ENTITIES
// ============================================================================

export interface ReceptionistOverviewMetrics {
  waitingQueueCount: number;
  inConsultationCount: number;
  todayAppointments: number;
  totalRegisteredPatients: number;
  pendingTasks: number;
}

export interface PatientCheckinItem {
  checkinId: string;
  queueToken: string;
  patientId: string;
  patientNumber: string;
  patientName: string;
  appointmentId: string | null;
  departmentId: string;
  departmentName: string;
  assignedDoctorId: string | null;
  assignedDoctorName: string | null;
  visitReason: string;
  priority: QueuePriority;
  queueStatus: QueueStatus;
  checkedInAt: string;
  calledAt: string | null;
  completedAt: string | null;
}

export interface PatientRegistrationItem {
  patientId: string;
  patientNumber: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  bloodGroup: string | null;
  allergies: string | null;
  createdAt: string;
}

export interface RegistrationTaskItem {
  taskId: string;
  patientId: string | null;
  patientNumber: string | null;
  patientName: string | null;
  assignedTo: string;
  assignedToName: string;
  taskTitle: string;
  taskType: RegistrationTaskType;
  description: string | null;
  priority: RegistrationTaskPriority;
  status: RegistrationTaskStatus;
  dueAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface ReceptionistAppointmentItem extends DoctorAppointmentItem {
  doctorId: string;
  doctorName: string;
  departmentId: string;
}
