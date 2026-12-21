import { DashboardError } from "@/domain/exceptions/DashboardError";

export const STAFF_ROLES = [
  "Admin",
  "Doctor",
  "Nurse",
  "Ambulance",
  "Receptionist",
] as const;

export type StaffRoleName = (typeof STAFF_ROLES)[number];

export const BED_STATUSES = [
  "Available",
  "Occupied",
  "Maintenance",
  "Reserved",
  "Cleaning",
] as const;
export type BedStatus = (typeof BED_STATUSES)[number];

export const APPOINTMENT_STATUSES = [
  "Scheduled",
  "Checked-In",
  "In Progress",
  "Completed",
  "Cancelled",
  "No Show",
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const APPOINTMENT_VISIT_TYPES = [
  "Consultation",
  "Follow-Up",
  "Emergency",
  "Procedure",
  "Telehealth",
] as const;
export type AppointmentVisitType = (typeof APPOINTMENT_VISIT_TYPES)[number];

export const CONSULTATION_STATUSES = [
  "Pending",
  "In Progress",
  "Completed",
  "Follow-Up Required",
] as const;
export type ConsultationStatus = (typeof CONSULTATION_STATUSES)[number];

export const NURSING_TASK_STATUSES = [
  "Pending",
  "In Progress",
  "Completed",
  "Deferred",
  "Cancelled",
] as const;
export type NursingTaskStatus = (typeof NURSING_TASK_STATUSES)[number];

export const MEDICATION_STATUSES = [
  "Scheduled",
  "Due",
  "Administered",
  "Held",
  "Missed",
] as const;
export type MedicationStatus = (typeof MEDICATION_STATUSES)[number];

export const CARE_UPDATE_SHIFTS = ["Morning", "Afternoon", "Night"] as const;
export type CareUpdateShift = (typeof CARE_UPDATE_SHIFTS)[number];

export const CARE_UPDATE_CATEGORIES = [
  "Progress Note",
  "Hygiene & Comfort",
  "Nutrition & Hydration",
  "Mobility",
  "Patient Response",
  "Shift Handover",
] as const;
export type CareUpdateCategory = (typeof CARE_UPDATE_CATEGORIES)[number];

export const CARE_UPDATE_STATUSES = ["Open", "Reviewed", "Resolved"] as const;
export type CareUpdateStatus = (typeof CARE_UPDATE_STATUSES)[number];

export const AMBULANCE_STATUSES = [
  "Available",
  "Dispatched",
  "En Route",
  "On Scene",
  "Transporting",
  "At Hospital",
  "Maintenance",
] as const;
export type AmbulanceStatus = (typeof AMBULANCE_STATUSES)[number];

export const EMERGENCY_REQUEST_STATUSES = [
  "Pending",
  "Dispatched",
  "En Route",
  "On Scene",
  "Transporting",
  "Arrived",
  "Handed Over",
  "Cancelled",
] as const;
export type EmergencyRequestStatus = (typeof EMERGENCY_REQUEST_STATUSES)[number];

export const TRIAGE_LEVELS = [
  "Immediate",
  "Emergent",
  "Urgent",
  "Non-Urgent",
] as const;
export type TriageLevel = (typeof TRIAGE_LEVELS)[number];

export const HANDOVER_STATUSES = ["Pending", "Accepted", "Completed"] as const;
export type HandoverStatus = (typeof HANDOVER_STATUSES)[number];

export const QUEUE_PRIORITIES = ["Emergency", "Urgent", "Normal"] as const;
export type QueuePriority = (typeof QUEUE_PRIORITIES)[number];

export const QUEUE_STATUSES = [
  "Waiting",
  "In Consultation",
  "Completed",
  "Cancelled",
  "No Show",
] as const;
export type QueueStatus = (typeof QUEUE_STATUSES)[number];

export const REGISTRATION_TASK_TYPES = [
  "Registration",
  "Insurance Verification",
  "ID Verification",
  "Appointment Scheduling",
  "Discharge Clearance",
  "Follow-Up",
] as const;
export type RegistrationTaskType = (typeof REGISTRATION_TASK_TYPES)[number];

export const REGISTRATION_TASK_PRIORITIES = ["Urgent", "High", "Medium", "Low"] as const;
export type RegistrationTaskPriority = (typeof REGISTRATION_TASK_PRIORITIES)[number];

export const REGISTRATION_TASK_STATUSES = [
  "Pending",
  "In Progress",
  "Completed",
  "Cancelled",
] as const;
export type RegistrationTaskStatus = (typeof REGISTRATION_TASK_STATUSES)[number];

export const PATIENT_GENDERS = ["Male", "Female", "Other", "Unknown"] as const;
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export function assertValidEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fieldLabel: string
): T {
  if (typeof value !== "string" || !allowed.includes(value as T)) {
    throw new DashboardError(
      `Invalid ${fieldLabel}. Allowed values: ${allowed.join(", ")}.`,
      400,
      "VALIDATION_ERROR"
    );
  }
  return value as T;
}

export function assertPositiveId(value: unknown, fieldLabel: string): string {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) {
    return String(value);
  }
  if (typeof value === "string" && /^\d+$/.test(value.trim()) && Number(value.trim()) > 0) {
    return value.trim();
  }
  throw new DashboardError(`Invalid ${fieldLabel}.`, 400, "VALIDATION_ERROR");
}

export function assertNonEmptyText(
  value: unknown,
  fieldLabel: string,
  maxLength = 2000
): string {
  if (typeof value !== "string") {
    throw new DashboardError(`${fieldLabel} is required.`, 400, "VALIDATION_ERROR");
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw new DashboardError(`${fieldLabel} cannot be empty.`, 400, "VALIDATION_ERROR");
  }
  if (trimmed.length > maxLength) {
    throw new DashboardError(
      `${fieldLabel} must be at most ${maxLength} characters.`,
      400,
      "VALIDATION_ERROR"
    );
  }
  return trimmed;
}
