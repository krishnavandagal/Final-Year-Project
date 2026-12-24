export type NursePatientHealthStatus = "Critical" | "Monitoring" | "Stable";

export interface NurseAssignedPatient {
  patientId: string;
  fullName: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  contactNumber: string;
  department: string;
  doctorName: string;
  roomBed: string;
  admissionDate: string;
  status: NursePatientHealthStatus;
  allergies: string[];
  existingConditions: string[];
  currentDiagnosis: string;
  treatmentPlan: string;
  medicalHistory: string[];
  latestVitals: {
    bloodPressure: string;
    temperature: string;
    pulse: string;
    oxygenLevel: string;
    recordedAt: string;
  };
}

export type NurseTaskPriority = "High" | "Medium" | "Low";
export type NurseTaskStatus = "Pending" | "In Progress" | "Completed";

export interface NurseTaskRecord {
  taskId: string;
  patientId: string;
  patientName: string;
  description: string;
  assignedDateTime: string;
  priority: NurseTaskPriority;
  status: NurseTaskStatus;
  isOverdue: boolean;
  category: "Vitals" | "Medication" | "Monitoring" | "Care";
  vitals?: {
    bp: string;
    temp: string;
    pulse: string;
    spo2: string;
  };
  notes: string;
}

export type MedicationAdminStatus = "Upcoming" | "Due" | "Administered" | "Missed";

export interface NurseMedicationRecord {
  id: string;
  patientId: string;
  patientName: string;
  medicationName: string;
  dosage: string;
  administrationTime: string;
  frequency: string;
  duration: string;
  prescribingDoctor: string;
  status: MedicationAdminStatus;
  instructions: string;
  administeredAt?: string;
  administeredBy?: string;
}

export type CareUpdateCategory =
  | "Care Note"
  | "Condition Change"
  | "Recovery Progress"
  | "Doctor Instruction"
  | "Critical Alert";

export interface NurseCareUpdateRecord {
  id: string;
  patientId: string;
  patientName: string;
  dateTime: string;
  recordedBy: string;
  category: CareUpdateCategory;
  description: string;
  priority: NurseTaskPriority;
  doctorCarePlan?: string;
}

export const INITIAL_NURSE_ASSIGNED_PATIENTS: NurseAssignedPatient[] = [
  {
    patientId: "PAT-2402",
    fullName: "Emily Davis",
    age: 34,
    gender: "Female",
    contactNumber: "+91 98111 45210",
    department: "Emergency & Trauma",
    doctorName: "Dr. Siddharth Rao",
    roomBed: "Ward A • Bed 101",
    admissionDate: "2026-12-22",
    status: "Critical",
    allergies: ["Penicillin"],
    existingConditions: ["Mild Asthma"],
    currentDiagnosis: "Post-trauma acute respiratory distress observation",
    treatmentPlan: "2-hourly SpO2 & BP monitoring, oxygen support at 2L/min, IV fluids.",
    medicalHistory: [
      "2026-12-22: Admitted via ER after road traffic fall.",
      "2025-06-11: Outpatient pulmonary function check (normal).",
    ],
    latestVitals: {
      bloodPressure: "102/68 mmHg",
      temperature: "99.4 °F",
      pulse: "106 bpm",
      oxygenLevel: "93%",
      recordedAt: "30 mins ago",
    },
  },
  {
    patientId: "PAT-2405",
    fullName: "Michael Chen",
    age: 63,
    gender: "Male",
    contactNumber: "+91 98901 66540",
    department: "Cardiology",
    doctorName: "Dr. Arvind Sharma",
    roomBed: "Ward B • Bed 203",
    admissionDate: "2026-12-21",
    status: "Monitoring",
    allergies: ["Iodine contrast"],
    existingConditions: ["Atrial Fibrillation", "CKD Stage 2"],
    currentDiagnosis: "Paroxysmal Atrial Fibrillation — Rate Control",
    treatmentPlan: "Continuous telemetry, oral diltiazem schedule, strict fluid chart.",
    medicalHistory: [
      "2026-12-21: Transferred from cardiac observation for rate stabilization.",
      "2024-09-14: Diagnosed with paroxysmal AF.",
    ],
    latestVitals: {
      bloodPressure: "128/80 mmHg",
      temperature: "98.6 °F",
      pulse: "84 bpm",
      oxygenLevel: "97%",
      recordedAt: "1 hr ago",
    },
  },
  {
    patientId: "PAT-2408",
    fullName: "Sarah Johnson",
    age: 37,
    gender: "Female",
    contactNumber: "+91 98812 54321",
    department: "General Medicine",
    doctorName: "Dr. Rajesh Verma",
    roomBed: "Ward A • Bed 102",
    admissionDate: "2026-12-20",
    status: "Stable",
    allergies: ["None known"],
    existingConditions: ["Iron-deficiency Anemia"],
    currentDiagnosis: "Post-viral dehydration recovery",
    treatmentPlan: "Oral hydration, vitamin supplementation, morning ambulation.",
    medicalHistory: [
      "2026-12-20: Admitted for IV rehydration and electrolyte correction.",
    ],
    latestVitals: {
      bloodPressure: "118/76 mmHg",
      temperature: "98.4 °F",
      pulse: "74 bpm",
      oxygenLevel: "99%",
      recordedAt: "2 hrs ago",
    },
  },
  {
    patientId: "PAT-2401",
    fullName: "Aarav Kulkarni",
    age: 46,
    gender: "Male",
    contactNumber: "+91 98230 11220",
    department: "Cardiology",
    doctorName: "Dr. Arvind Sharma",
    roomBed: "Cardiac ICU • Bed 04",
    admissionDate: "2026-12-20",
    status: "Monitoring",
    allergies: ["Sulfa drugs"],
    existingConditions: ["Hypertension", "Type 2 Diabetes"],
    currentDiagnosis: "Unstable Angina — Post-stabilization",
    treatmentPlan: "4-hourly cardiac vitals, evening statin & antiplatelet doses.",
    medicalHistory: [
      "2026-12-20: Admitted with chest tightness; troponin mildly elevated.",
    ],
    latestVitals: {
      bloodPressure: "126/78 mmHg",
      temperature: "98.5 °F",
      pulse: "70 bpm",
      oxygenLevel: "98%",
      recordedAt: "45 mins ago",
    },
  },
];

export const INITIAL_NURSE_TASKS: NurseTaskRecord[] = [
  {
    taskId: "TSK-101",
    patientId: "PAT-2402",
    patientName: "Emily Davis",
    description: "Check Vital Signs (BP, Temp, Pulse, SpO2)",
    assignedDateTime: "2026-12-23 09:00 AM",
    priority: "High",
    status: "Pending",
    isOverdue: true,
    category: "Vitals",
    vitals: { bp: "102/68", temp: "99.4", pulse: "106", spo2: "93" },
    notes: "Monitor SpO2 closely; escalate if below 92%.",
  },
  {
    taskId: "TSK-102",
    patientId: "PAT-2405",
    patientName: "Michael Chen",
    description: "Administer Morning Rate-Control Medication",
    assignedDateTime: "2026-12-23 09:30 AM",
    priority: "High",
    status: "In Progress",
    isOverdue: false,
    category: "Medication",
    notes: "Verify resting heart rate before administering Diltiazem.",
  },
  {
    taskId: "TSK-103",
    patientId: "PAT-2408",
    patientName: "Sarah Johnson",
    description: "Update Patient Hydration & Intake Record",
    assignedDateTime: "2026-12-23 10:30 AM",
    priority: "Low",
    status: "Completed",
    isOverdue: false,
    category: "Care",
    notes: "Oral fluid intake 1.4L recorded; patient comfortable.",
  },
  {
    taskId: "TSK-104",
    patientId: "PAT-2401",
    patientName: "Aarav Kulkarni",
    description: "4-Hourly Cardiac Monitoring & ECG Lead Check",
    assignedDateTime: "2026-12-23 11:00 AM",
    priority: "Medium",
    status: "Pending",
    isOverdue: false,
    category: "Monitoring",
    vitals: { bp: "126/78", temp: "98.5", pulse: "70", spo2: "98" },
    notes: "Confirm lead placement and check chest discomfort score.",
  },
];

export const INITIAL_NURSE_MEDICATIONS: NurseMedicationRecord[] = [
  {
    id: "MED-501",
    patientId: "PAT-2402",
    patientName: "Emily Davis",
    medicationName: "Paracetamol IV",
    dosage: "500 mg",
    administrationTime: "09:00 AM",
    frequency: "Every 8 hours",
    duration: "3 days",
    prescribingDoctor: "Dr. Siddharth Rao",
    status: "Due",
    instructions: "Infuse slowly over 15 minutes; monitor temperature after 45 mins.",
  },
  {
    id: "MED-502",
    patientId: "PAT-2405",
    patientName: "Michael Chen",
    medicationName: "Diltiazem",
    dosage: "30 mg",
    administrationTime: "10:00 AM",
    frequency: "Three times daily",
    duration: "14 days",
    prescribingDoctor: "Dr. Arvind Sharma",
    status: "Due",
    instructions: "Check radial pulse for 60 seconds prior to oral administration.",
  },
  {
    id: "MED-503",
    patientId: "PAT-2408",
    patientName: "Sarah Johnson",
    medicationName: "Vitamin D3 + Oral Electrolytes",
    dosage: "1000 IU",
    administrationTime: "01:00 PM",
    frequency: "Once daily",
    duration: "10 days",
    prescribingDoctor: "Dr. Rajesh Verma",
    status: "Upcoming",
    instructions: "Administer after lunch with a full glass of water.",
  },
  {
    id: "MED-504",
    patientId: "PAT-2401",
    patientName: "Aarav Kulkarni",
    medicationName: "Aspirin",
    dosage: "75 mg",
    administrationTime: "08:00 AM",
    frequency: "Once daily",
    duration: "Ongoing",
    prescribingDoctor: "Dr. Arvind Sharma",
    status: "Administered",
    instructions: "Give with food to minimize gastric irritation.",
    administeredAt: "2026-12-23 08:05 AM",
    administeredBy: "Nurse Riya Patel",
  },
  {
    id: "MED-505",
    patientId: "PAT-2405",
    patientName: "Michael Chen",
    medicationName: "Apixaban",
    dosage: "5 mg",
    administrationTime: "07:00 AM",
    frequency: "Twice daily",
    duration: "30 days",
    prescribingDoctor: "Dr. Arvind Sharma",
    status: "Missed",
    instructions: "Patient was away for morning echo; reschedule with physician approval.",
  },
];

export const INITIAL_NURSE_CARE_UPDATES: NurseCareUpdateRecord[] = [
  {
    id: "CU-201",
    patientId: "PAT-2402",
    patientName: "Emily Davis",
    dateTime: "2026-12-23 08:45 AM",
    recordedBy: "Nurse Riya Patel",
    category: "Critical Alert",
    description: "SpO2 dipped to 93% during morning movement; oxygen maintained at 2L/min and Dr. Siddharth Rao notified.",
    priority: "High",
    doctorCarePlan: "Continue 2L/min nasal cannula; repeat ABG if SpO2 drops below 92%.",
  },
  {
    id: "CU-202",
    patientId: "PAT-2405",
    patientName: "Michael Chen",
    dateTime: "2026-12-23 08:15 AM",
    recordedBy: "Nurse Deepak Kulkarni",
    category: "Condition Change",
    description: "Telemetry shows stable sinus rhythm at 84 bpm overnight. Resting comfortably without palpitations.",
    priority: "Medium",
    doctorCarePlan: "Maintain oral Diltiazem schedule and monitor renal panel.",
  },
  {
    id: "CU-203",
    patientId: "PAT-2408",
    patientName: "Sarah Johnson",
    dateTime: "2026-12-22 06:30 PM",
    recordedBy: "Nurse Riya Patel",
    category: "Recovery Progress",
    description: "Tolerating oral fluids well; dizziness resolved and ambulating independently in Ward A.",
    priority: "Low",
    doctorCarePlan: "Prepare for morning discharge review if vitals remain normal.",
  },
];
