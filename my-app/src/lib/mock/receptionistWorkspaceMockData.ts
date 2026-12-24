export type ReceptionistRegistrationStatus =
  | "Registered"
  | "Active Outpatient"
  | "Admitted"
  | "Pending Verification";

export interface ReceptionistPatientRecord {
  patientId: string;
  fullName: string;
  dateOfBirth: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  bloodGroup: string;
  mobileNumber: string;
  email: string;
  residentialAddress: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  existingConditions: string;
  knownAllergies: string;
  medicalHistory: string;
  registrationDate: string;
  assignedDepartment: string;
  registrationStatus: ReceptionistRegistrationStatus;
}

export type ReceptionAppointmentStatus =
  | "Confirmed"
  | "Pending"
  | "Completed"
  | "Cancelled";

export type PatientCheckInStatus =
  | "Waiting"
  | "Checked In"
  | "In Consultation"
  | "Completed";

export interface ReceptionistAppointmentRecord {
  appointmentId: string;
  patientId: string;
  patientName: string;
  department: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  status: ReceptionAppointmentStatus;
  checkInStatus: PatientCheckInStatus;
  arrivalTime: string | null;
  queuePosition: number | null;
  notes: string;
}

export const RECEPTION_DOCTORS_BY_DEPARTMENT: Record<string, string[]> = {
  Cardiology: ["Dr. Arvind Sharma", "Dr. Meera Iyer"],
  "General Medicine": ["Dr. Rajesh Verma", "Dr. Anjali Desai"],
  Neurology: ["Dr. Kavita Menon"],
  "Emergency & Trauma": ["Dr. Siddharth Rao"],
  Orthopedics: ["Dr. Vikram Joshi"],
};

export const INITIAL_RECEPTIONIST_PATIENTS: ReceptionistPatientRecord[] = [
  {
    patientId: "PAT-2501",
    fullName: "Neha Deshpande",
    dateOfBirth: "1986-05-14",
    age: 40,
    gender: "Female",
    bloodGroup: "O+",
    mobileNumber: "+91 98500 77112",
    email: "neha.deshpande@example.com",
    residentialAddress: "12 Prabhat Road, Pune - 411004",
    emergencyContactName: "Rohan Deshpande",
    emergencyContactNumber: "+91 98500 77113",
    existingConditions: "Mild Hypertension",
    knownAllergies: "None known",
    medicalHistory: "Annual preventive screening in 2025.",
    registrationDate: "2026-12-23",
    assignedDepartment: "General Medicine",
    registrationStatus: "Active Outpatient",
  },
  {
    patientId: "PAT-2502",
    fullName: "Vikram Malhotra",
    dateOfBirth: "1974-11-02",
    age: 52,
    gender: "Male",
    bloodGroup: "B+",
    mobileNumber: "+91 98220 44321",
    email: "vikram.malhotra@example.com",
    residentialAddress: "45 Kothrud Enclave, Pune - 411038",
    emergencyContactName: "Pooja Malhotra",
    emergencyContactNumber: "+91 98220 44322",
    existingConditions: "Type 2 Diabetes",
    knownAllergies: "Penicillin",
    medicalHistory: "Cardiology OPD follow-up every 6 months.",
    registrationDate: "2026-12-22",
    assignedDepartment: "Cardiology",
    registrationStatus: "Registered",
  },
  {
    patientId: "PAT-2503",
    fullName: "Anita Joshi",
    dateOfBirth: "1993-03-19",
    age: 33,
    gender: "Female",
    bloodGroup: "A+",
    mobileNumber: "+91 97650 88210",
    email: "anita.joshi@example.com",
    residentialAddress: "78 Viman Nagar, Pune - 411014",
    emergencyContactName: "Suresh Joshi",
    emergencyContactNumber: "+91 97650 88211",
    existingConditions: "Migraine",
    knownAllergies: "Dust, Pollen",
    medicalHistory: "Neurology consultation in Oct 2026.",
    registrationDate: "2026-12-21",
    assignedDepartment: "Neurology",
    registrationStatus: "Pending Verification",
  },
];

export const INITIAL_RECEPTIONIST_APPOINTMENTS: ReceptionistAppointmentRecord[] = [
  {
    appointmentId: "APT-401",
    patientId: "PAT-2501",
    patientName: "Neha Deshpande",
    department: "General Medicine",
    doctorName: "Dr. Rajesh Verma",
    appointmentDate: "2026-12-23",
    appointmentTime: "09:30 AM",
    status: "Confirmed",
    checkInStatus: "In Consultation",
    arrivalTime: "09:18 AM",
    queuePosition: 1,
    notes: "Fasting lipid panel brought by patient.",
  },
  {
    appointmentId: "APT-402",
    patientId: "PAT-2502",
    patientName: "Vikram Malhotra",
    department: "Cardiology",
    doctorName: "Dr. Arvind Sharma",
    appointmentDate: "2026-12-23",
    appointmentTime: "10:15 AM",
    status: "Confirmed",
    checkInStatus: "Checked In",
    arrivalTime: "10:02 AM",
    queuePosition: 2,
    notes: "ECG completed at desk.",
  },
  {
    appointmentId: "APT-403",
    patientId: "PAT-2503",
    patientName: "Anita Joshi",
    department: "Neurology",
    doctorName: "Dr. Kavita Menon",
    appointmentDate: "2026-12-23",
    appointmentTime: "11:00 AM",
    status: "Pending",
    checkInStatus: "Waiting",
    arrivalTime: null,
    queuePosition: 3,
    notes: "Awaiting patient arrival at front desk.",
  },
  {
    appointmentId: "APT-404",
    patientId: "PAT-2408",
    patientName: "Sarah Johnson",
    department: "General Medicine",
    doctorName: "Dr. Rajesh Verma",
    appointmentDate: "2026-12-23",
    appointmentTime: "08:45 AM",
    status: "Completed",
    checkInStatus: "Completed",
    arrivalTime: "08:35 AM",
    queuePosition: null,
    notes: "Consultation finished.",
  },
];
