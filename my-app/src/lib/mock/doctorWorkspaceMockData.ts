export type PatientClinicalStatus = "Stable" | "Monitoring" | "Critical" | "Follow-Up";

export interface DoctorPatientMedication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface DoctorConsultationNote {
  id: string;
  date: string;
  author: string;
  summary: string;
}

export interface DoctorMedicalHistoryItem {
  id: string;
  date: string;
  event: string;
  detail: string;
}

export interface DoctorAssignedPatient {
  patientId: string;
  fullName: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  bloodGroup: string;
  contactNumber: string;
  email: string;
  address: string;
  department: string;
  wardBed: string;
  status: PatientClinicalStatus;
  lastVisit: string;
  allergies: string[];
  existingConditions: string[];
  currentDiagnosis: string;
  treatmentPlan: string;
  prescribedMedications: DoctorPatientMedication[];
  medicalHistory: DoctorMedicalHistoryItem[];
  consultationNotes: DoctorConsultationNote[];
}

export type DoctorAppointmentStatus = "Confirmed" | "Pending" | "Completed" | "Cancelled";

export interface DoctorAppointmentRecord {
  id: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: "Male" | "Female" | "Other";
  contactNumber: string;
  department: string;
  date: string;
  time: string;
  bucket: "Today" | "Upcoming";
  visitType: "Consultation" | "Follow-Up" | "Urgent Review" | "Post-Op Check";
  status: DoctorAppointmentStatus;
  reason: string;
  notes: string;
}

export const INITIAL_DOCTOR_ASSIGNED_PATIENTS: DoctorAssignedPatient[] = [
  {
    patientId: "PAT-2401",
    fullName: "Aarav Kulkarni",
    age: 46,
    gender: "Male",
    bloodGroup: "B+",
    contactNumber: "+91 98230 11220",
    email: "aarav.kulkarni@example.com",
    address: "14 Koregaon Park, Pune",
    department: "Cardiology",
    wardBed: "Cardiac ICU • Bed 04",
    status: "Monitoring",
    lastVisit: "2026-12-22",
    allergies: ["Penicillin", "Sulfa drugs"],
    existingConditions: ["Hypertension", "Type 2 Diabetes"],
    currentDiagnosis: "Unstable Angina — Post-stabilization monitoring",
    treatmentPlan: "Continue dual antiplatelet therapy, daily ECG monitoring, and low-sodium cardiac diet.",
    prescribedMedications: [
      { id: "med-1", name: "Atorvastatin", dosage: "40 mg", frequency: "Once daily (Night)", duration: "30 days" },
      { id: "med-2", name: "Aspirin", dosage: "75 mg", frequency: "Once daily (Morning)", duration: "Ongoing" },
      { id: "med-3", name: "Metoprolol", dosage: "25 mg", frequency: "Twice daily", duration: "14 days" },
    ],
    medicalHistory: [
      { id: "mh-1", date: "2026-12-20", event: "Emergency Cardiac Admission", detail: "Admitted with chest tightness; troponin mildly elevated." },
      { id: "mh-2", date: "2026-10-08", event: "Outpatient Echo Screening", detail: "LVEF 54%, mild left ventricular hypertrophy." },
    ],
    consultationNotes: [
      {
        id: "cn-1",
        date: "2026-12-22 09:30 AM",
        author: "Assigned Physician",
        summary: "Vitals stable overnight (BP 126/78 mmHg, HR 68 bpm). No recurrent chest pain.",
      },
    ],
  },
  {
    patientId: "PAT-2402",
    fullName: "John Smith",
    age: 52,
    gender: "Male",
    bloodGroup: "O+",
    contactNumber: "+91 98111 45210",
    email: "john.smith@example.com",
    address: "88 Baner Road, Pune",
    department: "General Medicine",
    wardBed: "OPD Room 102",
    status: "Stable",
    lastVisit: "2026-12-23",
    allergies: ["None known"],
    existingConditions: ["Seasonal Asthma"],
    currentDiagnosis: "Acute Viral Bronchitis",
    treatmentPlan: "Hydration, steam inhalation, bronchodilator inhaler PRN, and follow-up in 5 days.",
    prescribedMedications: [
      { id: "med-4", name: "Salbutamol Inhaler", dosage: "100 mcg", frequency: "As needed", duration: "14 days" },
      { id: "med-5", name: "Paracetamol", dosage: "500 mg", frequency: "Every 8 hours if fever", duration: "5 days" },
    ],
    medicalHistory: [
      { id: "mh-3", date: "2026-12-23", event: "Morning OPD Consultation", detail: "SpO2 98% on room air, mild dry cough for 3 days." },
    ],
    consultationNotes: [
      {
        id: "cn-2",
        date: "2026-12-23 09:15 AM",
        author: "Assigned Physician",
        summary: "Lungs clear on auscultation except mild expiratory wheeze. Advised rest and hydration.",
      },
    ],
  },
  {
    patientId: "PAT-2405",
    fullName: "Michael Chen",
    age: 63,
    gender: "Male",
    bloodGroup: "O-",
    contactNumber: "+91 98901 66540",
    email: "michael.chen@example.com",
    address: "21 Aundh Enclave, Pune",
    department: "Cardiology",
    wardBed: "Ward B • Bed 203",
    status: "Critical",
    lastVisit: "2026-12-22",
    allergies: ["Iodine contrast"],
    existingConditions: ["Atrial Fibrillation", "Chronic Kidney Disease Stage 2"],
    currentDiagnosis: "Paroxysmal Atrial Fibrillation with Rapid Ventricular Response",
    treatmentPlan: "Rate control via IV diltiazem transition to oral maintenance; monitor renal panel.",
    prescribedMedications: [
      { id: "med-6", name: "Apixaban", dosage: "5 mg", frequency: "Twice daily", duration: "30 days" },
      { id: "med-7", name: "Diltiazem", dosage: "30 mg", frequency: "Three times daily", duration: "14 days" },
    ],
    medicalHistory: [
      { id: "mh-4", date: "2026-12-21", event: "Inpatient Telemetry Transfer", detail: "Heart rate peaked at 138 bpm; stabilized to 86 bpm." },
    ],
    consultationNotes: [
      {
        id: "cn-3",
        date: "2026-12-22 04:45 PM",
        author: "Assigned Physician",
        summary: "Telemetry shows sinus rhythm recovery. Continue close electrolyte and rate monitoring.",
      },
    ],
  },
  {
    patientId: "PAT-2409",
    fullName: "Priya Patel",
    age: 35,
    gender: "Female",
    bloodGroup: "A+",
    contactNumber: "+91 98220 99412",
    email: "priya.patel@example.com",
    address: "42 Viman Nagar, Pune",
    department: "Cardiology",
    wardBed: "OPD Cardiology",
    status: "Follow-Up",
    lastVisit: "2026-12-18",
    allergies: ["Latex"],
    existingConditions: ["Mild Mitral Valve Prolapse"],
    currentDiagnosis: "Routine Post-Echo Follow-Up",
    treatmentPlan: "Maintain moderate aerobic exercise and annual echocardiogram.",
    prescribedMedications: [
      { id: "med-8", name: "Magnesium Glycinate", dosage: "200 mg", frequency: "Once daily", duration: "30 days" },
    ],
    medicalHistory: [
      { id: "mh-5", date: "2026-12-18", event: "Cardiology Follow-up", detail: "Asymptomatic, normal exercise tolerance." },
    ],
    consultationNotes: [
      {
        id: "cn-4",
        date: "2026-12-18 11:20 AM",
        author: "Assigned Physician",
        summary: "Patient reports zero palpitations over the last 3 months. Cleared for normal activity.",
      },
    ],
  },
  {
    patientId: "PAT-2410",
    fullName: "Neha Deshpande",
    age: 40,
    gender: "Female",
    bloodGroup: "O+",
    contactNumber: "+91 98500 77112",
    email: "neha.deshpande@example.com",
    address: "12 Prabhat Road, Pune",
    department: "General Medicine",
    wardBed: "OPD Room 104",
    status: "Stable",
    lastVisit: "2026-12-21",
    allergies: ["None known"],
    existingConditions: ["Mild Hypertension"],
    currentDiagnosis: "Essential Hypertension — Controlled",
    treatmentPlan: "Continue low-dose ACE inhibitor and home BP log.",
    prescribedMedications: [
      { id: "med-9", name: "Ramipril", dosage: "2.5 mg", frequency: "Once daily (Morning)", duration: "30 days" },
    ],
    medicalHistory: [
      { id: "mh-6", date: "2026-12-21", event: "Preventive Checkup", detail: "BP 122/78 mmHg, lipid profile within target." },
    ],
    consultationNotes: [
      {
        id: "cn-5",
        date: "2026-12-21 10:15 AM",
        author: "Assigned Physician",
        summary: "Good medication adherence; advised 30 mins daily brisk walking.",
      },
    ],
  },
  {
    patientId: "PAT-2411",
    fullName: "Vikram Malhotra",
    age: 55,
    gender: "Male",
    bloodGroup: "B+",
    contactNumber: "+91 98220 44321",
    email: "vikram.malhotra@example.com",
    address: "45 Kothrud Enclave, Pune",
    department: "Cardiology",
    wardBed: "Ward A • Bed 108",
    status: "Monitoring",
    lastVisit: "2026-12-22",
    allergies: ["Penicillin"],
    existingConditions: ["Type 2 Diabetes", "Dyslipidemia"],
    currentDiagnosis: "Stable Effort Angina — Medication Titration",
    treatmentPlan: "Repeat stress ECG after 2 weeks; continue anti-anginal therapy.",
    prescribedMedications: [
      { id: "med-10", name: "Clopidogrel", dosage: "75 mg", frequency: "Once daily", duration: "30 days" },
    ],
    medicalHistory: [
      { id: "mh-7", date: "2026-12-22", event: "Cardiology Inpatient Review", detail: "No rest angina; blood glucose well controlled." },
    ],
    consultationNotes: [
      {
        id: "cn-6",
        date: "2026-12-22 02:30 PM",
        author: "Assigned Physician",
        summary: "Cleared for step-down ward monitoring; review HbA1c next visit.",
      },
    ],
  },
  {
    patientId: "PAT-2412",
    fullName: "Anita Joshi",
    age: 33,
    gender: "Female",
    bloodGroup: "A+",
    contactNumber: "+91 97650 88210",
    email: "anita.joshi@example.com",
    address: "78 Viman Nagar, Pune",
    department: "General Medicine",
    wardBed: "OPD Room 105",
    status: "Follow-Up",
    lastVisit: "2026-12-19",
    allergies: ["Dust", "Pollen"],
    existingConditions: ["Allergic Rhinitis"],
    currentDiagnosis: "Post-viral Fatigue & Allergic Rhinitis",
    treatmentPlan: "Intranasal corticosteroid spray and hydration.",
    prescribedMedications: [
      { id: "med-11", name: "Cetirizine", dosage: "10 mg", frequency: "Once daily (Night)", duration: "10 days" },
    ],
    medicalHistory: [
      { id: "mh-8", date: "2026-12-19", event: "OPD Consultation", detail: "Afebrile, mild nasal congestion." },
    ],
    consultationNotes: [
      {
        id: "cn-7",
        date: "2026-12-19 04:00 PM",
        author: "Assigned Physician",
        summary: "Symptoms improving steadily; follow up if congestion persists beyond 10 days.",
      },
    ],
  },
  {
    patientId: "PAT-2413",
    fullName: "Rohan Deshmukh",
    age: 58,
    gender: "Male",
    bloodGroup: "A+",
    contactNumber: "+91 97654 32109",
    email: "rohan.deshmukh@example.com",
    address: "90 Shivajinagar, Pune",
    department: "Cardiology",
    wardBed: "Ward B • Bed 210",
    status: "Stable",
    lastVisit: "2026-12-20",
    allergies: ["None known"],
    existingConditions: ["Hypertension"],
    currentDiagnosis: "Post-ablation Rhythm Follow-Up",
    treatmentPlan: "Continue beta-blocker maintenance and 24-hour Holter next month.",
    prescribedMedications: [
      { id: "med-12", name: "Bisoprolol", dosage: "5 mg", frequency: "Once daily", duration: "30 days" },
    ],
    medicalHistory: [
      { id: "mh-9", date: "2026-12-20", event: "Cardiology Discharge Review", detail: "Normal sinus rhythm on 12-lead ECG." },
    ],
    consultationNotes: [
      {
        id: "cn-8",
        date: "2026-12-20 11:45 AM",
        author: "Assigned Physician",
        summary: "Stable hemodynamics; cleared for outpatient follow-up.",
      },
    ],
  },
];

export const INITIAL_DOCTOR_APPOINTMENTS: DoctorAppointmentRecord[] = [
  {
    id: "APT-301",
    patientId: "PAT-2402",
    patientName: "John Smith",
    patientAge: 52,
    patientGender: "Male",
    contactNumber: "+91 98111 45210",
    department: "General Medicine",
    date: "2026-12-23",
    time: "09:00 AM",
    bucket: "Today",
    visitType: "Consultation",
    status: "Confirmed",
    reason: "Persistent cough and mild shortness of breath",
    notes: "Spirometry and SpO2 check scheduled.",
  },
  {
    id: "APT-302",
    patientId: "PAT-2409",
    patientName: "Priya Patel",
    patientAge: 35,
    patientGender: "Female",
    contactNumber: "+91 98220 99412",
    department: "Cardiology",
    date: "2026-12-23",
    time: "10:30 AM",
    bucket: "Today",
    visitType: "Follow-Up",
    status: "Pending",
    reason: "Echocardiogram review & medication check",
    notes: "Awaiting doctor confirmation for morning slot.",
  },
  {
    id: "APT-303",
    patientId: "PAT-2405",
    patientName: "Michael Chen",
    patientAge: 63,
    patientGender: "Male",
    contactNumber: "+91 98901 66540",
    department: "Cardiology",
    date: "2026-12-23",
    time: "02:00 PM",
    bucket: "Today",
    visitType: "Urgent Review",
    status: "Confirmed",
    reason: "Telemetry follow-up and anticoagulation review",
    notes: "Inpatient bedside consultation in Ward B.",
  },
  {
    id: "APT-304",
    patientId: "PAT-2401",
    patientName: "Aarav Kulkarni",
    patientAge: 46,
    patientGender: "Male",
    contactNumber: "+91 98230 11220",
    department: "Cardiology",
    date: "2026-12-24",
    time: "11:00 AM",
    bucket: "Upcoming",
    visitType: "Post-Op Check",
    status: "Pending",
    reason: "Post-stabilization ECG and discharge readiness",
    notes: "Requested by Cardiac ICU team.",
  },
  {
    id: "APT-305",
    patientId: "PAT-2411",
    patientName: "Neha Deshpande",
    patientAge: 40,
    patientGender: "Female",
    contactNumber: "+91 98500 77112",
    department: "General Medicine",
    date: "2026-12-25",
    time: "03:30 PM",
    bucket: "Upcoming",
    visitType: "Consultation",
    status: "Confirmed",
    reason: "Annual preventive metabolic & BP screening",
    notes: "Fasting lipid panel uploaded.",
  },
  {
    id: "APT-306",
    patientId: "PAT-2408",
    patientName: "Sarah Johnson",
    patientAge: 37,
    patientGender: "Female",
    contactNumber: "+91 98812 54321",
    department: "General Medicine",
    date: "2026-12-22",
    time: "04:00 PM",
    bucket: "Today",
    visitType: "Follow-Up",
    status: "Completed",
    reason: "Post-discharge recovery review",
    notes: "Completed and cleared.",
  },
];
