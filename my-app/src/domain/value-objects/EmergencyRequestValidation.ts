import {
  AmbulanceAvailabilityStatus,
  EmergencyPriority,
  EmergencyRequestStatus,
  EmergencyType,
} from "@/domain/entities/EmergencyFleet";

export const EMERGENCY_TYPES: readonly EmergencyType[] = [
  "Accident",
  "Cardiac",
  "Medical",
  "Other",
];

export const EMERGENCY_PRIORITIES: readonly EmergencyPriority[] = [
  "Critical",
  "High",
  "Medium",
];

export const EMERGENCY_STATUSES: readonly EmergencyRequestStatus[] = [
  "Pending",
  "Assigned",
  "In Transit",
  "Completed",
  "Cancelled",
];

export const AMBULANCE_AVAILABILITY_STATUSES: readonly AmbulanceAvailabilityStatus[] = [
  "Available",
  "On Duty",
  "Out of Service",
];

export interface CreateEmergencyRequestInput {
  patientName: string;
  patientIdentifier?: string;
  contactNumber: string;
  emergencyType: string;
  priority: string;
  emergencyDetails?: string;
  pickupLocation: string;
  hospitalDestination: string;
  additionalInstructions?: string;
}

export type EmergencyFormFieldName =
  | "patientName"
  | "contactNumber"
  | "emergencyType"
  | "priority"
  | "pickupLocation"
  | "hospitalDestination";

export type EmergencyFormFieldErrors = Partial<
  Record<EmergencyFormFieldName, string>
>;

export interface SanitizedCreateEmergencyRequest {
  patientName: string;
  patientIdentifier: string | null;
  contactNumber: string;
  emergencyType: EmergencyType;
  priority: EmergencyPriority;
  emergencyDetails: string | null;
  pickupLocation: string;
  hospitalDestination: string;
  additionalInstructions: string | null;
}

const CONTACT_FORMAT_REGEX = /^[+\d\s()-]{7,24}$/;

/**
 * Validates all required fields and contact number format for an ambulance request.
 */
export function validateCreateEmergencyRequest(
  input: CreateEmergencyRequestInput
): {
  isValid: boolean;
  fieldErrors: EmergencyFormFieldErrors;
  sanitized?: SanitizedCreateEmergencyRequest;
} {
  const fieldErrors: EmergencyFormFieldErrors = {};

  const patientName = input.patientName.trim();
  const patientIdentifier = input.patientIdentifier?.trim() || null;
  const contactNumber = input.contactNumber.trim();
  const pickupLocation = input.pickupLocation.trim();
  const hospitalDestination = input.hospitalDestination.trim();
  const emergencyDetails = input.emergencyDetails?.trim() || null;
  const additionalInstructions = input.additionalInstructions?.trim() || null;

  if (!patientName || patientName.length < 2) {
    fieldErrors.patientName = "Patient name is required (at least 2 characters).";
  }

  const digitsOnly = contactNumber.replace(/\D/g, "");
  if (
    !contactNumber ||
    !CONTACT_FORMAT_REGEX.test(contactNumber) ||
    digitsOnly.length < 7 ||
    digitsOnly.length > 15
  ) {
    fieldErrors.contactNumber =
      "Enter a valid contact number (7 to 15 digits).";
  }

  if (!EMERGENCY_TYPES.includes(input.emergencyType as EmergencyType)) {
    fieldErrors.emergencyType = "Select a valid emergency type.";
  }

  if (!EMERGENCY_PRIORITIES.includes(input.priority as EmergencyPriority)) {
    fieldErrors.priority = "Select a valid priority level.";
  }

  if (!pickupLocation || pickupLocation.length < 3) {
    fieldErrors.pickupLocation = "Pickup location is required.";
  }

  if (!hospitalDestination || hospitalDestination.length < 3) {
    fieldErrors.hospitalDestination = "Hospital destination is required.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { isValid: false, fieldErrors };
  }

  return {
    isValid: true,
    fieldErrors: {},
    sanitized: {
      patientName,
      patientIdentifier,
      contactNumber,
      emergencyType: input.emergencyType as EmergencyType,
      priority: input.priority as EmergencyPriority,
      emergencyDetails,
      pickupLocation,
      hospitalDestination,
      additionalInstructions,
    },
  };
}
