import { HeaderNotificationItem } from "@/presentation/components/dashboard/NotificationPanel";

export const ADMIN_NOTIFICATIONS: HeaderNotificationItem[] = [
  {
    id: "admin-n1",
    title: "System Update",
    description: "New features are now available in MediEdge AI v1.0.0.",
    time: "1h ago",
  },
  {
    id: "admin-n2",
    title: "Maintenance Notice",
    description: "Scheduled maintenance tonight from 1:00 AM to 2:00 AM.",
    time: "3h ago",
  },
];

export const ADMIN_OVERVIEW_STATS = [
  { id: "total-patients", label: "Total Patients", value: "1,248", tone: "blue" as const },
  { id: "total-doctors", label: "Total Doctors", value: "125", tone: "cyan" as const },
  { id: "total-staff", label: "Total Staff", value: "320", tone: "purple" as const },
  { id: "available-beds", label: "Available Beds", value: "180", tone: "blue" as const },
  { id: "occupied-beds", label: "Occupied Beds", value: "45", tone: "green" as const },
  { id: "todays-appointments", label: "Today's Appointments", value: "85", tone: "purple" as const },
  { id: "emergency-cases", label: "Emergency Cases", value: "12", tone: "red" as const },
];

export const ADMIN_RECENT_ACTIVITIES = [
  {
    id: "act-1",
    title: "New staff member added",
    detail: "Dr. Sneha Patil — Doctor",
    time: "2h ago",
    tone: "blue" as const,
  },
  {
    id: "act-2",
    title: "Appointment booked",
    detail: "OPD — Cardiology",
    time: "3h ago",
    tone: "amber" as const,
  },
  {
    id: "act-3",
    title: "New patient registered",
    detail: "Patient #P72488",
    time: "4h ago",
    tone: "green" as const,
  },
  {
    id: "act-4",
    title: "Report generated",
    detail: "Daily Hospital Report",
    time: "5h ago",
    tone: "purple" as const,
  },
];

export const DOCTOR_NOTIFICATIONS: HeaderNotificationItem[] = [
  {
    id: "doc-n1",
    title: "Consultation Ready",
    description: "John Smith checked in for 09:00 AM General Medicine.",
    time: "15m ago",
  },
  {
    id: "doc-n2",
    title: "Lab Report Uploaded",
    description: "CBC & Lipid panel available for Priya Patel.",
    time: "1h ago",
  },
];

export const DOCTOR_APPOINTMENTS = [
  {
    id: "d-apt-1",
    time: "09:00 AM",
    patientName: "John Smith",
    department: "General Medicine",
    status: "In Progress" as const,
  },
  {
    id: "d-apt-2",
    time: "10:30 AM",
    patientName: "Priya Patel",
    department: "Cardiology",
    status: "Upcoming" as const,
  },
  {
    id: "d-apt-3",
    time: "02:00 PM",
    patientName: "Robert Wilson",
    department: "Internal Medicine",
    status: "Upcoming" as const,
  },
];

export const DOCTOR_RECENT_ACTIVITY = [
  {
    id: "da-1",
    title: "New patient record added — Emily Davis",
    time: "2h ago",
    tone: "green" as const,
  },
  {
    id: "da-2",
    title: "Appointment updated — Michael Chen",
    time: "3h ago",
    tone: "blue" as const,
  },
  {
    id: "da-3",
    title: "Report viewed — Sarah Johnson",
    time: "4h ago",
    tone: "purple" as const,
  },
];

export const DOCTOR_PATIENT_TREND = [28, 32, 31, 37, 36, 42, 41, 45, 48];
export const DOCTOR_CONSULT_TREND = [1, 2, 2, 4, 3, 5, 4, 6, 5];

export const NURSE_NOTIFICATIONS: HeaderNotificationItem[] = [
  {
    id: "nur-n1",
    title: "Medication Due Soon",
    description: "Paracetamol 500mg scheduled at 09:00 AM (Ward A).",
    time: "10m ago",
  },
  {
    id: "nur-n2",
    title: "Observation Logged",
    description: "Emily Davis vitals updated by night shift.",
    time: "1h ago",
  },
];

export const NURSE_PATIENTS = [
  { id: "np-1", name: "Emily Davis", ward: "Ward A", bed: "Bed 101", status: "Critical" as const },
  { id: "np-2", name: "Michael Chen", ward: "Ward B", bed: "Bed 203", status: "Monitoring" as const },
  { id: "np-3", name: "Sarah Johnson", ward: "Ward A", bed: "Bed 102", status: "Stable" as const },
];

export const NURSE_TASKS = [
  { id: "nt-1", title: "Check Vital Signs", detail: "Room 101 · 30 min ago", tone: "cyan" as const, completed: false },
  { id: "nt-2", title: "Administer Medication", detail: "Room 203 · 1 hr ago", tone: "amber" as const, completed: false },
  { id: "nt-3", title: "Update Patient Record", detail: "Room 102 · 1 hr ago", tone: "blue" as const, completed: false },
];

export const NURSE_VITALS_BY_RANGE = {
  Today: {
    labels: ["8AM", "10AM", "12PM", "2PM", "4PM", "6PM", "8PM"],
    heartRate: [108, 120, 122, 148, 134, 142, 154],
    bloodPressure: [84, 96, 98, 114, 108, 120, 116],
    temperature: [52, 62, 60, 74, 72, 86, 80],
  },
  "Last 24h": {
    labels: ["00h", "04h", "08h", "12h", "16h", "20h", "24h"],
    heartRate: [98, 102, 110, 132, 128, 138, 134],
    bloodPressure: [82, 88, 94, 108, 104, 112, 110],
    temperature: [50, 54, 58, 68, 66, 76, 72],
  },
  "This Week": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    heartRate: [112, 118, 125, 136, 130, 126, 122],
    bloodPressure: [90, 94, 102, 110, 106, 100, 98],
    temperature: [56, 60, 65, 72, 70, 64, 62],
  },
};

export const NURSE_MEDICATIONS = [
  { id: "med-1", time: "09:00 AM", name: "Paracetamol – 500mg", status: "Due Now" as const, tone: "blue" as const },
  { id: "med-2", time: "01:00 PM", name: "Vitamin D – 1000 IU", status: "Upcoming" as const, tone: "cyan" as const },
  { id: "med-3", time: "09:00 PM", name: "Antibiotic – 250mg", status: "Upcoming" as const, tone: "amber" as const },
];

export const NURSE_CARE_UPDATES = [
  { id: "cu-1", title: "Patient condition improved", detail: "(Emily Davis)", time: "1h ago", tone: "blue" as const },
  { id: "cu-2", title: "New observation added", detail: "(Room 203)", time: "2h ago", tone: "purple" as const },
];

export const AMBULANCE_NOTIFICATIONS: HeaderNotificationItem[] = [
  {
    id: "amb-n1",
    title: "Trauma Dispatch Alert",
    description: "NH-48, Near Dehu Road — Immediate response required.",
    time: "2m ago",
  },
  {
    id: "amb-n2",
    title: "Handover Confirmed",
    description: "Patient handed over to Emergency Room.",
    time: "5m ago",
  },
];

export const AMBULANCE_REQUESTS = [
  { id: "er-1", priority: "Critical" as const, title: "Road Accident – NH-48", location: "Dehu Road", time: "2 min ago" },
  { id: "er-2", priority: "High" as const, title: "Cardiac Emergency", location: "Pradhikaran", time: "5 min ago" },
  { id: "er-3", priority: "Medium" as const, title: "Patient Transfer", location: "Sassoon Hospital", time: "8 min ago" },
];

export const RECEPTION_NOTIFICATIONS: HeaderNotificationItem[] = [
  {
    id: "rec-n1",
    title: "Queue Update",
    description: "Aarav Sharma waiting at Front Desk #1.",
    time: "5m ago",
  },
  {
    id: "rec-n2",
    title: "Insurance Verification",
    description: "Pending policy confirmation for Rohit Naik.",
    time: "20m ago",
  },
];

export const RECEPTION_QUEUE = [
  { num: 1, patientName: "Aarav Sharma", time: "09:30 AM", status: "Waiting" as const },
  { num: 2, patientName: "Priya Deshmukh", time: "09:35 AM", status: "In Progress" as const },
  { num: 3, patientName: "Rohan Patil", time: "09:40 AM", status: "Waiting" as const },
  { num: 4, patientName: "Sneha More", time: "09:45 AM", status: "Upcoming" as const },
  { num: 5, patientName: "Aditya Kulkarni", time: "09:50 AM", status: "Upcoming" as const },
];

export const RECEPTION_PENDING_TASKS = [
  { id: "rt-1", title: "Incomplete Form – Meera Desai", time: "Today, 09:20 AM", priority: "High" as const, completed: false },
  { id: "rt-2", title: "Insurance Details – Rohit Naik", time: "Today, 09:35 AM", priority: "Medium" as const, completed: false },
  { id: "rt-3", title: "Payment Pending – Kavya Iyer", time: "Today, 09:50 AM", priority: "Low" as const, completed: false },
];

export const RECEPTION_REGISTRATION_TREND = [4, 6, 5, 8, 7, 10, 9, 12];
