export type AdminPatientStatus = "Admitted" | "Discharged" | "Under Observation";

export interface AdminPatientRecord {
  patientId: string;
  fullName: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  contactNumber: string;
  email: string;
  bloodGroup: string;
  assignedDepartment: string;
  admissionDate: string;
  dischargeDate: string | null;
  status: AdminPatientStatus;
  emergencyContact: string;
  wardRoom: string;
}

export type DepartmentStatus = "Active" | "Inactive";

export interface DepartmentMemberSummary {
  employeeId: string;
  fullName: string;
  role: "Doctor" | "Nurse" | "Receptionist" | "Admin";
  designation: string;
  status: "Active" | "Inactive";
}

export interface AdminDepartmentRecord {
  id: string;
  code: string;
  name: string;
  headOfDepartment: string;
  location: string;
  contactExtension: string;
  description: string;
  status: DepartmentStatus;
  doctorCount: number;
  staffCount: number;
  totalBeds: number;
  occupiedBeds: number;
  assignedDoctors: DepartmentMemberSummary[];
  assignedStaff: DepartmentMemberSummary[];
}

export type StaffRoleOption = "Admin" | "Doctor" | "Nurse" | "Receptionist";
export type StaffAccountStatus = "Active" | "Inactive";

export interface AdminStaffRecord {
  employeeId: string;
  fullName: string;
  email: string;
  contactNumber: string;
  role: StaffRoleOption;
  department: string;
  status: StaffAccountStatus;
  joinedDate: string;
  shift: string;
}

export interface RolePermissionMatrixItem {
  role: StaffRoleOption;
  description: string;
  permissions: {
    viewDashboard: boolean;
    managePatients: boolean;
    manageClinicalNotes: boolean;
    manageStaff: boolean;
    manageDepartments: boolean;
    manageSystemSettings: boolean;
    useAiChatbot: boolean;
    useAiCopilot: boolean;
  };
}

export interface SystemActivityLogItem {
  id: string;
  title: string;
  detail: string;
  actor: string;
  timestamp: string;
  category: "Security" | "Configuration" | "Permissions" | "Backup";
}

export interface AdminSystemSettingsState {
  hospitalInfo: {
    hospitalName: string;
    tagline: string;
    address: string;
    contactNumber: string;
    emailAddress: string;
    registrationCode: string;
    lastUpdated: string;
  };
  applicationSettings: {
    applicationName: string;
    defaultDashboard: "Admin Dashboard" | "Role-Based Default";
    language: "English (US)" | "English (UK)" | "Hindi";
    timezone: "Asia/Kolkata (IST)" | "UTC" | "America/New_York (EST)";
    dateFormat: "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
  };
  notificationSettings: {
    enableEmailNotifications: boolean;
    enableSmsNotifications: boolean;
    autoBackup: boolean;
    criticalSystemAlerts: boolean;
    dailyAuditDigest: boolean;
  };
  securitySettings: {
    sessionTimeout: "30 Minutes" | "2 Hours" | "8 Hours" | "24 Hours";
    passwordExpiry: "30 Days" | "60 Days" | "90 Days" | "180 Days";
    minPasswordLength: "8 Characters" | "10 Characters" | "12 Characters";
    enforceStrongPasswords: boolean;
    auditLoginAttempts: boolean;
  };
}

export const INITIAL_ADMIN_PATIENT_RECORDS: AdminPatientRecord[] = [
  {
    patientId: "PAT-2401",
    fullName: "Aarav Kulkarni",
    age: 46,
    gender: "Male",
    contactNumber: "+91 98230 11220",
    email: "aarav.kulkarni@example.com",
    bloodGroup: "B+",
    assignedDepartment: "Cardiology",
    admissionDate: "2026-12-20",
    dischargeDate: null,
    status: "Admitted",
    emergencyContact: "Meera Kulkarni (+91 98230 11221)",
    wardRoom: "Cardiac ICU • Bed 04",
  },
  {
    patientId: "PAT-2402",
    fullName: "Emily Davis",
    age: 34,
    gender: "Female",
    contactNumber: "+91 98111 45210",
    email: "emily.davis@example.com",
    bloodGroup: "O+",
    assignedDepartment: "Emergency & Trauma",
    admissionDate: "2026-12-22",
    dischargeDate: null,
    status: "Under Observation",
    emergencyContact: "Mark Davis (+91 98111 45219)",
    wardRoom: "Observation Ward A • Bed 101",
  },
  {
    patientId: "PAT-2403",
    fullName: "Rohan Deshmukh",
    age: 58,
    gender: "Male",
    contactNumber: "+91 97654 32109",
    email: "rohan.deshmukh@example.com",
    bloodGroup: "A+",
    assignedDepartment: "General Medicine",
    admissionDate: "2026-12-14",
    dischargeDate: "2026-12-19",
    status: "Discharged",
    emergencyContact: "Sunita Deshmukh (+91 97654 32100)",
    wardRoom: "General Ward B • Discharged",
  },
  {
    patientId: "PAT-2404",
    fullName: "Priya Nair",
    age: 29,
    gender: "Female",
    contactNumber: "+91 99221 77880",
    email: "priya.nair@example.com",
    bloodGroup: "AB+",
    assignedDepartment: "Neurology",
    admissionDate: "2026-12-21",
    dischargeDate: null,
    status: "Admitted",
    emergencyContact: "Vikram Nair (+91 99221 77881)",
    wardRoom: "Neuro Care • Bed 12",
  },
  {
    patientId: "PAT-2405",
    fullName: "Michael Chen",
    age: 63,
    gender: "Male",
    contactNumber: "+91 98901 66540",
    email: "michael.chen@example.com",
    bloodGroup: "O-",
    assignedDepartment: "Cardiology",
    admissionDate: "2026-12-21",
    dischargeDate: null,
    status: "Under Observation",
    emergencyContact: "Linda Chen (+91 98901 66541)",
    wardRoom: "Ward B • Bed 203",
  },
  {
    patientId: "PAT-2406",
    fullName: "Sneha Joshi",
    age: 41,
    gender: "Female",
    contactNumber: "+91 98225 90870",
    email: "sneha.joshi@example.com",
    bloodGroup: "A-",
    assignedDepartment: "Orthopedics",
    admissionDate: "2026-12-11",
    dischargeDate: "2026-12-18",
    status: "Discharged",
    emergencyContact: "Amit Joshi (+91 98225 90871)",
    wardRoom: "Ortho Recovery • Discharged",
  },
  {
    patientId: "PAT-2407",
    fullName: "Kabir Malhotra",
    age: 52,
    gender: "Male",
    contactNumber: "+91 98109 33445",
    email: "kabir.malhotra@example.com",
    bloodGroup: "B-",
    assignedDepartment: "Pediatrics & Family",
    admissionDate: "2026-12-19",
    dischargeDate: null,
    status: "Admitted",
    emergencyContact: "Neha Malhotra (+91 98109 33446)",
    wardRoom: "Wing C • Bed 305",
  },
  {
    patientId: "PAT-2408",
    fullName: "Sarah Johnson",
    age: 37,
    gender: "Female",
    contactNumber: "+91 98812 54321",
    email: "sarah.johnson@example.com",
    bloodGroup: "O+",
    assignedDepartment: "General Medicine",
    admissionDate: "2026-12-16",
    dischargeDate: "2026-12-20",
    status: "Discharged",
    emergencyContact: "David Johnson (+91 98812 54322)",
    wardRoom: "Ward A • Discharged",
  },
];

export const INITIAL_ADMIN_DEPARTMENTS: AdminDepartmentRecord[] = [
  {
    id: "dept-cardiology",
    code: "CARD-01",
    name: "Cardiology",
    headOfDepartment: "Dr. Arvind Sharma",
    location: "Block A • Floor 2",
    contactExtension: "Ext. 2104",
    description: "Cardiac diagnostics, interventional cardiology, and coronary care unit.",
    status: "Active",
    doctorCount: 14,
    staffCount: 38,
    totalBeds: 45,
    occupiedBeds: 34,
    assignedDoctors: [
      { employeeId: "EMP-1002", fullName: "Dr. Arvind Sharma", role: "Doctor", designation: "Chief Cardiologist", status: "Active" },
      { employeeId: "EMP-1008", fullName: "Dr. Meera Iyer", role: "Doctor", designation: "Interventional Cardiologist", status: "Active" },
    ],
    assignedStaff: [
      { employeeId: "EMP-1003", fullName: "Nurse Riya Patel", role: "Nurse", designation: "Senior Cardiac Nurse", status: "Active" },
      { employeeId: "EMP-1011", fullName: "Ananya Verma", role: "Receptionist", designation: "Cardiology Desk Coordinator", status: "Active" },
    ],
  },
  {
    id: "dept-general-med",
    code: "GMED-02",
    name: "General Medicine",
    headOfDepartment: "Dr. Rajesh Verma",
    location: "Block B • Floor 1",
    contactExtension: "Ext. 1102",
    description: "Internal medicine, inpatient consultations, and chronic disease care.",
    status: "Active",
    doctorCount: 18,
    staffCount: 44,
    totalBeds: 60,
    occupiedBeds: 42,
    assignedDoctors: [
      { employeeId: "EMP-1005", fullName: "Dr. Rajesh Verma", role: "Doctor", designation: "Senior Physician", status: "Active" },
    ],
    assignedStaff: [
      { employeeId: "EMP-1004", fullName: "Kiran Rao", role: "Receptionist", designation: "OPD Front Desk", status: "Active" },
    ],
  },
  {
    id: "dept-neurology",
    code: "NEUR-03",
    name: "Neurology",
    headOfDepartment: "Dr. Kavita Menon",
    location: "Block A • Floor 4",
    contactExtension: "Ext. 4108",
    description: "Stroke unit, neuro-diagnostics, and neurological rehabilitation.",
    status: "Active",
    doctorCount: 10,
    staffCount: 26,
    totalBeds: 30,
    occupiedBeds: 22,
    assignedDoctors: [
      { employeeId: "EMP-1006", fullName: "Dr. Kavita Menon", role: "Doctor", designation: "Lead Neurologist", status: "Active" },
    ],
    assignedStaff: [
      { employeeId: "EMP-1009", fullName: "NursePooja Nair", role: "Nurse", designation: "Neuro ICU Nurse", status: "Active" },
    ],
  },
  {
    id: "dept-emergency",
    code: "EMRG-04",
    name: "Emergency & Trauma",
    headOfDepartment: "Dr. Siddharth Rao",
    location: "Ground Floor • East Wing",
    contactExtension: "Ext. 9110",
    description: "24/7 emergency triage, trauma stabilization, and ambulance handover bay.",
    status: "Active",
    doctorCount: 16,
    staffCount: 52,
    totalBeds: 40,
    occupiedBeds: 28,
    assignedDoctors: [
      { employeeId: "EMP-1007", fullName: "Dr. Siddharth Rao", role: "Doctor", designation: "Emergency Lead", status: "Active" },
    ],
    assignedStaff: [
      { employeeId: "EMP-1010", fullName: "Nurse Deepak Kulkarni", role: "Nurse", designation: "Triage Charge Nurse", status: "Active" },
    ],
  },
  {
    id: "dept-orthopedics",
    code: "ORTH-05",
    name: "Orthopedics",
    headOfDepartment: "Dr. Vikram Joshi",
    location: "Block C • Floor 2",
    contactExtension: "Ext. 2305",
    description: "Joint replacement, fracture care, and sports medicine.",
    status: "Active",
    doctorCount: 9,
    staffCount: 24,
    totalBeds: 35,
    occupiedBeds: 19,
    assignedDoctors: [
      { employeeId: "EMP-1012", fullName: "Dr. Vikram Joshi", role: "Doctor", designation: "Orthopedic Surgeon", status: "Active" },
    ],
    assignedStaff: [],
  },
  {
    id: "dept-rehab",
    code: "REHB-06",
    name: "Physiotherapy & Rehab",
    headOfDepartment: "Dr. Nisha Kapoor",
    location: "Block C • Floor 1",
    contactExtension: "Ext. 1309",
    description: "Post-operative physiotherapy and outpatient rehabilitation services.",
    status: "Inactive",
    doctorCount: 4,
    staffCount: 12,
    totalBeds: 15,
    occupiedBeds: 0,
    assignedDoctors: [],
    assignedStaff: [],
  },
];

export const INITIAL_ADMIN_STAFF: AdminStaffRecord[] = [
  {
    employeeId: "EMP-1001",
    fullName: "Admin User",
    email: "admin@mediedge.ai",
    contactNumber: "+91 98765 43210",
    role: "Admin",
    department: "Hospital Administration",
    status: "Active",
    joinedDate: "2024-03-10",
    shift: "Day (09:00 - 18:00)",
  },
  {
    employeeId: "EMP-1002",
    fullName: "Dr. Arvind Sharma",
    email: "dr.sharma@mediedge.ai",
    contactNumber: "+91 98765 11002",
    role: "Doctor",
    department: "Cardiology",
    status: "Active",
    joinedDate: "2024-04-15",
    shift: "Morning (08:00 - 16:00)",
  },
  {
    employeeId: "EMP-1003",
    fullName: "Nurse Riya Patel",
    email: "nurse.riya@mediedge.ai",
    contactNumber: "+91 98765 11003",
    role: "Nurse",
    department: "Cardiology",
    status: "Active",
    joinedDate: "2024-05-01",
    shift: "Morning (07:00 - 15:00)",
  },
  {
    employeeId: "EMP-1004",
    fullName: "Kiran Rao",
    email: "reception.kiran@mediedge.ai",
    contactNumber: "+91 98765 11004",
    role: "Receptionist",
    department: "General Medicine",
    status: "Active",
    joinedDate: "2024-06-12",
    shift: "Day (08:30 - 17:30)",
  },
  {
    employeeId: "EMP-1005",
    fullName: "Dr. Rajesh Verma",
    email: "dr.verma@mediedge.ai",
    contactNumber: "+91 98765 11005",
    role: "Doctor",
    department: "General Medicine",
    status: "Active",
    joinedDate: "2024-07-20",
    shift: "Morning (09:00 - 17:00)",
  },
  {
    employeeId: "EMP-1006",
    fullName: "Dr. Kavita Menon",
    email: "dr.menon@mediedge.ai",
    contactNumber: "+91 98765 11006",
    role: "Doctor",
    department: "Neurology",
    status: "Active",
    joinedDate: "2024-09-02",
    shift: "Day (10:00 - 18:00)",
  },
  {
    employeeId: "EMP-1007",
    fullName: "Nurse Deepak Kulkarni",
    email: "nurse.deepak@mediedge.ai",
    contactNumber: "+91 98765 11007",
    role: "Nurse",
    department: "Emergency & Trauma",
    status: "Active",
    joinedDate: "2025-01-14",
    shift: "Night (22:00 - 06:00)",
  },
  {
    employeeId: "EMP-1008",
    fullName: "Ananya Verma",
    email: "ananya.verma@mediedge.ai",
    contactNumber: "+91 98765 11008",
    role: "Receptionist",
    department: "Emergency & Trauma",
    status: "Inactive",
    joinedDate: "2025-02-18",
    shift: "Evening (14:00 - 22:00)",
  },
];

export const INITIAL_SYSTEM_SETTINGS: AdminSystemSettingsState = {
  hospitalInfo: {
    hospitalName: "MediEdge Hospital",
    tagline: "Innovation • Care • Better Tomorrow",
    address: "123 Health Care Avenue, Pune - 411001",
    contactNumber: "+91 98765 43210",
    emailAddress: "contact@mediedge.ai",
    registrationCode: "MH-PUNE-2026-MED",
    lastUpdated: "22 Dec 2026, 04:30 PM",
  },
  applicationSettings: {
    applicationName: "MediEdge AI",
    defaultDashboard: "Admin Dashboard",
    language: "English (US)",
    timezone: "Asia/Kolkata (IST)",
    dateFormat: "DD/MM/YYYY",
  },
  notificationSettings: {
    enableEmailNotifications: true,
    enableSmsNotifications: true,
    autoBackup: true,
    criticalSystemAlerts: true,
    dailyAuditDigest: false,
  },
  securitySettings: {
    sessionTimeout: "8 Hours",
    passwordExpiry: "90 Days",
    minPasswordLength: "8 Characters",
    enforceStrongPasswords: true,
    auditLoginAttempts: true,
  },
};

export const INITIAL_ROLE_PERMISSIONS: RolePermissionMatrixItem[] = [
  {
    role: "Admin",
    description: "Full administrative oversight, staff & department management, and system configuration.",
    permissions: {
      viewDashboard: true,
      managePatients: true,
      manageClinicalNotes: false,
      manageStaff: true,
      manageDepartments: true,
      manageSystemSettings: true,
      useAiChatbot: true,
      useAiCopilot: true,
    },
  },
  {
    role: "Doctor",
    description: "Clinical consultations, assigned patient medical histories, and appointment schedules.",
    permissions: {
      viewDashboard: true,
      managePatients: true,
      manageClinicalNotes: true,
      manageStaff: false,
      manageDepartments: false,
      manageSystemSettings: false,
      useAiChatbot: true,
      useAiCopilot: true,
    },
  },
  {
    role: "Nurse",
    description: "Assigned patient vitals monitoring, medication schedules, and nursing task updates.",
    permissions: {
      viewDashboard: true,
      managePatients: true,
      manageClinicalNotes: false,
      manageStaff: false,
      manageDepartments: false,
      manageSystemSettings: false,
      useAiChatbot: true,
      useAiCopilot: false,
    },
  },
  {
    role: "Receptionist",
    description: "Front-desk patient registration, appointment scheduling, and emergency dispatch intake.",
    permissions: {
      viewDashboard: true,
      managePatients: true,
      manageClinicalNotes: false,
      manageStaff: false,
      manageDepartments: false,
      manageSystemSettings: false,
      useAiChatbot: true,
      useAiCopilot: false,
    },
  },
];

export const INITIAL_SYSTEM_ACTIVITY: SystemActivityLogItem[] = [
  {
    id: "act-1",
    title: "Hospital configuration verified",
    detail: "Contact directory and primary hospital address confirmed for MediEdge Hospital.",
    actor: "Admin User",
    timestamp: "22 Dec 2026, 04:30 PM",
    category: "Configuration",
  },
  {
    id: "act-2",
    title: "Session timeout policy updated",
    detail: "Authenticated workspace session duration set to 8 Hours with HttpOnly cookie enforcement.",
    actor: "Admin User",
    timestamp: "22 Dec 2026, 02:15 PM",
    category: "Security",
  },
  {
    id: "act-3",
    title: "Role permission audit completed",
    detail: "Confirmed 4 active RBAC roles (Admin, Doctor, Nurse, Receptionist).",
    actor: "System Audit",
    timestamp: "21 Dec 2026, 06:00 PM",
    category: "Permissions",
  },
  {
    id: "act-4",
    title: "Automated PostgreSQL snapshot",
    detail: "Local database backup completed cleanly (PostgreSQL 16.1).",
    actor: "Scheduler",
    timestamp: "21 Dec 2026, 02:00 AM",
    category: "Backup",
  },
];
