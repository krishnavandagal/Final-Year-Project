-- ============================================================================
-- MediEdge AI - Fictional Development Seed Data for Role-Based Dashboards
-- Safe to rerun: all inserts are idempotent (ON CONFLICT / WHERE NOT EXISTS).
-- Fictional development data only — contains no real patient information.
-- Contains NO patient_vitals or vital-sign data.
-- ============================================================================

BEGIN;

-- 1. Ensure base roles and departments exist
INSERT INTO roles (role_name, description) VALUES
    ('Admin', 'System and hospital operations administrator'),
    ('Doctor', 'Licensed medical practitioner responsible for diagnosis and treatment'),
    ('Nurse', 'Clinical nursing staff managing ward care and patient monitoring'),
    ('Ambulance', 'Emergency medical transport and pre-hospital response staff'),
    ('Receptionist', 'Front-desk staff managing patient registration and admissions')
ON CONFLICT (role_name) DO NOTHING;

INSERT INTO departments (department_name, description) VALUES
    ('Administration', 'Hospital administration, operations, and system governance'),
    ('General Medicine', 'General internal medicine and outpatient/inpatient care'),
    ('Emergency', 'Emergency triage, trauma, and acute response department'),
    ('Nursing', 'Central nursing services and inpatient ward coordination'),
    ('Cardiology', 'Cardiovascular diagnosis, treatment, and intensive care'),
    ('Neurology', 'Neurological diagnosis, stroke care, and neuro-monitoring')
ON CONFLICT (department_name) DO NOTHING;

UPDATE departments SET department_code = 'ADM' WHERE department_name = 'Administration' AND department_code IS NULL;
UPDATE departments SET department_code = 'GEN' WHERE department_name = 'General Medicine' AND department_code IS NULL;
UPDATE departments SET department_code = 'EMR' WHERE department_name = 'Emergency' AND department_code IS NULL;
UPDATE departments SET department_code = 'NUR' WHERE department_name = 'Nursing' AND department_code IS NULL;
UPDATE departments SET department_code = 'CRD' WHERE department_name = 'Cardiology' AND department_code IS NULL;
UPDATE departments SET department_code = 'NEU' WHERE department_name = 'Neurology' AND department_code IS NULL;

-- 2. Fictional development staff accounts (Phase 1 DevPlainTextPasswordVerifier compatible)
INSERT INTO users (employee_id, full_name, email, password_hash, role_id, department_id, email_verified, is_active)
SELECT v.employee_id, v.full_name, v.email, v.password_hash, r.role_id, d.department_id, TRUE, TRUE
FROM (VALUES
    ('EMPADM001', 'Aarav Kulkarni', 'admin.dev@mediedge.local', 'MediEdge@123', 'Admin', 'Administration'),
    ('EMPDOC001', 'Dr. Meera Deshmukh', 'doctor.dev@mediedge.local', 'MediEdge@123', 'Doctor', 'Cardiology'),
    ('EMPDOC002', 'Dr. Rohan Nair', 'doctor2.dev@mediedge.local', 'MediEdge@123', 'Doctor', 'General Medicine'),
    ('EMPNUR001', 'Sneha Patil', 'nurse.dev@mediedge.local', 'MediEdge@123', 'Nurse', 'Nursing'),
    ('EMPNUR002', 'Kavita Joshi', 'nurse2.dev@mediedge.local', 'MediEdge@123', 'Nurse', 'Emergency'),
    ('EMPAMB001', 'Vikram Shinde', 'ambulance.dev@mediedge.local', 'MediEdge@123', 'Ambulance', 'Emergency'),
    ('EMPREC001', 'Priya Verma', 'reception.dev@mediedge.local', 'MediEdge@123', 'Receptionist', 'General Medicine')
) AS v(employee_id, full_name, email, password_hash, role_name, department_name)
JOIN roles r ON r.role_name = v.role_name
JOIN departments d ON d.department_name = v.department_name
ON CONFLICT (email) DO UPDATE SET employee_id = EXCLUDED.employee_id;

INSERT INTO staff_profiles (user_id, phone, designation, qualification, joining_date, shift_status)
SELECT u.user_id, v.phone, v.designation, v.qualification, v.joining_date::date, v.shift_status
FROM (VALUES
    ('EMPADM001', '+91-90000-10001', 'Chief Hospital Operations Admin', 'MHA', '2022-04-01', 'On Duty'),
    ('EMPDOC001', '+91-90000-10002', 'Senior Consultant Cardiologist', 'MD, DM Cardiology', '2021-06-15', 'On Duty'),
    ('EMPDOC002', '+91-90000-10003', 'Attending Physician', 'MBBS, MD Medicine', '2023-01-10', 'On Duty'),
    ('EMPNUR001', '+91-90000-10004', 'Senior Ward Nurse', 'B.Sc Nursing', '2022-09-01', 'On Duty'),
    ('EMPNUR002', '+91-90000-10005', 'Emergency Triage Nurse', 'GNM, B.Sc Nursing', '2023-05-12', 'On Call'),
    ('EMPAMB001', '+91-90000-10006', 'Lead Paramedic & EMT', 'EMT-P Certified', '2022-11-20', 'On Duty'),
    ('EMPREC001', '+91-90000-10007', 'Front-Desk Coordinator', 'BBA Healthcare', '2024-02-01', 'On Duty')
) AS v(employee_id, phone, designation, qualification, joining_date, shift_status)
JOIN users u ON u.employee_id = v.employee_id
ON CONFLICT (user_id) DO NOTHING;

-- Set department heads if not yet assigned
UPDATE departments d
SET head_user_id = u.user_id
FROM users u
WHERE d.head_user_id IS NULL
  AND (
    (d.department_name = 'Administration' AND u.employee_id = 'EMPADM001') OR
    (d.department_name = 'Cardiology' AND u.employee_id = 'EMPDOC001') OR
    (d.department_name = 'General Medicine' AND u.employee_id = 'EMPDOC002') OR
    (d.department_name = 'Nursing' AND u.employee_id = 'EMPNUR001') OR
    (d.department_name = 'Emergency' AND u.employee_id = 'EMPAMB001')
  );

-- 3. Fictional patients
INSERT INTO patients (patient_number, full_name, date_of_birth, gender, phone, email, address, blood_group, allergies)
VALUES
    ('PT-1001', 'Ananya Rao', '1988-03-14', 'Female', '+91-98111-00101', 'ananya.rao@example.test', '14 MG Road, Pune', 'O+', 'Penicillin'),
    ('PT-1002', 'Siddharth Mehta', '1975-11-22', 'Male', '+91-98111-00102', 'siddharth.mehta@example.test', '22 FC Road, Pune', 'A+', 'None known'),
    ('PT-1003', 'Neha Kapoor', '1994-07-08', 'Female', '+91-98111-00103', 'neha.kapoor@example.test', '8 Kothrud Lane, Pune', 'B+', 'Sulfa drugs'),
    ('PT-1004', 'Karan Malhotra', '1962-01-30', 'Male', '+91-98111-00104', 'karan.malhotra@example.test', '51 Baner Ave, Pune', 'AB+', 'Aspirin'),
    ('PT-1005', 'Diya Menon', '2001-09-19', 'Female', '+91-98111-00105', 'diya.menon@example.test', '9 Viman Nagar, Pune', 'O-', 'None known'),
    ('PT-1006', 'Rajesh Iyer', '1958-06-05', 'Male', '+91-98111-00106', 'rajesh.iyer@example.test', '33 Aundh Park, Pune', 'B-', 'Latex')
ON CONFLICT (patient_number) DO NOTHING;

-- 4. Hospital beds (reusing existing `beds` table)
INSERT INTO beds (ward_name, room_number, bed_number, bed_type, status, department_id)
SELECT v.ward_name, v.room_number, v.bed_number, v.bed_type, v.status, d.department_id
FROM (VALUES
    ('Cardiac ICU', 'C-101', 'B1', 'ICU', 'Occupied', 'Cardiology'),
    ('Cardiac ICU', 'C-101', 'B2', 'ICU', 'Available', 'Cardiology'),
    ('General Ward A', 'G-201', 'B1', 'General', 'Occupied', 'General Medicine'),
    ('General Ward A', 'G-201', 'B2', 'General', 'Available', 'General Medicine'),
    ('General Ward A', 'G-202', 'B1', 'Semi-Private', 'Cleaning', 'General Medicine'),
    ('Emergency Bay', 'E-01', 'B1', 'Emergency', 'Occupied', 'Emergency'),
    ('Emergency Bay', 'E-02', 'B1', 'Emergency', 'Available', 'Emergency'),
    ('Neuro Ward', 'N-301', 'B1', 'Isolation', 'Maintenance', 'Neurology')
) AS v(ward_name, room_number, bed_number, bed_type, status, department_name)
JOIN departments d ON d.department_name = v.department_name
ON CONFLICT (ward_name, room_number, bed_number) DO NOTHING;

-- 5. Active admissions & bed assignments
INSERT INTO admissions (patient_id, admitted_by, admission_date, admission_reason, status)
SELECT p.patient_id, u.user_id, NOW() - INTERVAL '2 days', 'Post-cardiac evaluation and inpatient observation', 'Admitted'
FROM patients p
JOIN users u ON u.employee_id = 'EMPREC001'
WHERE p.patient_number = 'PT-1001'
  AND NOT EXISTS (SELECT 1 FROM admissions a WHERE a.patient_id = p.patient_id AND a.status = 'Admitted');

INSERT INTO admissions (patient_id, admitted_by, admission_date, admission_reason, status)
SELECT p.patient_id, u.user_id, NOW() - INTERVAL '1 day', 'Respiratory recovery and medication therapy', 'Admitted'
FROM patients p
JOIN users u ON u.employee_id = 'EMPREC001'
WHERE p.patient_number = 'PT-1002'
  AND NOT EXISTS (SELECT 1 FROM admissions a WHERE a.patient_id = p.patient_id AND a.status = 'Admitted');

INSERT INTO admissions (patient_id, admitted_by, admission_date, admission_reason, status)
SELECT p.patient_id, u.user_id, NOW() - INTERVAL '4 hours', 'Acute chest discomfort triage observation', 'Admitted'
FROM patients p
JOIN users u ON u.employee_id = 'EMPDOC001'
WHERE p.patient_number = 'PT-1004'
  AND NOT EXISTS (SELECT 1 FROM admissions a WHERE a.patient_id = p.patient_id AND a.status = 'Admitted');

INSERT INTO bed_assignments (admission_id, bed_id, assigned_at)
SELECT a.admission_id, b.bed_id, a.admission_date
FROM admissions a
JOIN patients p ON p.patient_id = a.patient_id
JOIN beds b ON (
    (p.patient_number = 'PT-1001' AND b.ward_name = 'Cardiac ICU' AND b.room_number = 'C-101' AND b.bed_number = 'B1') OR
    (p.patient_number = 'PT-1002' AND b.ward_name = 'General Ward A' AND b.room_number = 'G-201' AND b.bed_number = 'B1') OR
    (p.patient_number = 'PT-1004' AND b.ward_name = 'Emergency Bay' AND b.room_number = 'E-01' AND b.bed_number = 'B1')
)
WHERE a.status = 'Admitted'
  AND NOT EXISTS (SELECT 1 FROM bed_assignments ba WHERE ba.admission_id = a.admission_id AND ba.released_at IS NULL)
  AND NOT EXISTS (SELECT 1 FROM bed_assignments ba WHERE ba.bed_id = b.bed_id AND ba.released_at IS NULL);

-- 6. Admin system_notifications, hospital_activities, audit_logs
INSERT INTO system_notifications (target_role_id, title, message, severity, category, is_read, created_by)
SELECT r.role_id, v.title, v.message, v.severity, v.category, FALSE, u.user_id
FROM (VALUES
    ('Admin', 'Cardiac ICU Occupancy Above 50%', 'Cardiac ICU bed C-101-B1 is occupied; reserve bed C-101-B2 remains ready.', 'Info', 'Capacity'),
    ('Admin', 'Neuro Ward Bed Maintenance', 'Neuro Ward room N-301 bed B1 is marked under scheduled maintenance.', 'Warning', 'Maintenance'),
    ('Admin', 'Emergency Dispatch Active', 'Ambulance AMB-01 is currently assigned to an active emergency request.', 'Critical', 'Emergency')
) AS v(role_name, title, message, severity, category)
JOIN roles r ON r.role_name = v.role_name
JOIN users u ON u.employee_id = 'EMPADM001'
WHERE NOT EXISTS (
    SELECT 1 FROM system_notifications sn WHERE sn.title = v.title
);

INSERT INTO hospital_activities (actor_user_id, department_id, activity_type, title, description, severity, entity_type)
SELECT u.user_id, d.department_id, v.activity_type, v.title, v.description, v.severity, v.entity_type
FROM (VALUES
    ('EMPREC001', 'General Medicine', 'PATIENT_ADMISSION', 'Patient Admitted to Cardiac ICU', 'Ananya Rao (PT-1001) admitted for post-cardiac evaluation.', 'Normal', 'admissions'),
    ('EMPDOC001', 'Cardiology', 'CONSULTATION_STARTED', 'Cardiology Review Initiated', 'Dr. Meera Deshmukh opened consultation for Karan Malhotra (PT-1004).', 'High', 'consultations'),
    ('EMPAMB001', 'Emergency', 'AMBULANCE_DISPATCH', 'Emergency Transport Dispatched', 'Unit AMB-01 dispatched for high-priority emergency callout.', 'Urgent', 'emergency_requests')
) AS v(emp_id, dept_name, activity_type, title, description, severity, entity_type)
JOIN users u ON u.employee_id = v.emp_id
JOIN departments d ON d.department_name = v.dept_name
WHERE NOT EXISTS (
    SELECT 1 FROM hospital_activities ha WHERE ha.title = v.title
);

INSERT INTO audit_logs (user_id, action, entity_type, details)
SELECT u.user_id, v.action, v.entity_type, v.details::jsonb
FROM (VALUES
    ('EMPADM001', 'SYSTEM_SEED_VERIFIED', 'departments', '{"message":"Verified initial 6 departments and bed capacity"}'),
    ('EMPREC001', 'PATIENT_REGISTERED', 'patients', '{"patientNumber":"PT-1001","channel":"Front Desk"}')
) AS v(emp_id, action, entity_type, details)
JOIN users u ON u.employee_id = v.emp_id
WHERE NOT EXISTS (
    SELECT 1 FROM audit_logs al WHERE al.action = v.action
);

-- 7. Doctor appointments, doctor_patient_assignments, consultations, doctor_reports
INSERT INTO appointments (appointment_code, patient_id, doctor_id, department_id, scheduled_start, scheduled_end, visit_type, reason, status, created_by)
SELECT v.code, p.patient_id, doc.user_id, d.department_id, v.start_at, v.end_at, v.visit_type, v.reason, v.status, rec.user_id
FROM (VALUES
    ('APT-2026-001', 'PT-1001', 'EMPDOC001', 'Cardiology', NOW() + INTERVAL '1 hour', NOW() + INTERVAL '1 hour 30 minutes', 'Follow-Up', 'Post-evaluation cardiology follow-up', 'Checked-In'),
    ('APT-2026-002', 'PT-1003', 'EMPDOC001', 'Cardiology', NOW() + INTERVAL '2 hours', NOW() + INTERVAL '2 hours 30 minutes', 'Consultation', 'Palpitations and dizziness screening', 'Scheduled'),
    ('APT-2026-003', 'PT-1004', 'EMPDOC001', 'Cardiology', NOW() - INTERVAL '30 minutes', NOW() + INTERVAL '15 minutes', 'Emergency', 'Acute chest discomfort assessment', 'In Progress'),
    ('APT-2026-004', 'PT-1002', 'EMPDOC002', 'General Medicine', NOW() + INTERVAL '3 hours', NOW() + INTERVAL '3 hours 30 minutes', 'Follow-Up', 'Respiratory medication review', 'Scheduled'),
    ('APT-2026-005', 'PT-1005', 'EMPDOC002', 'General Medicine', NOW() + INTERVAL '4 hours', NOW() + INTERVAL '4 hours 30 minutes', 'Consultation', 'Persistent fatigue workup', 'Scheduled')
) AS v(code, patient_no, doc_emp, dept_name, start_at, end_at, visit_type, reason, status)
JOIN patients p ON p.patient_number = v.patient_no
JOIN users doc ON doc.employee_id = v.doc_emp
JOIN departments d ON d.department_name = v.dept_name
JOIN users rec ON rec.employee_id = 'EMPREC001'
ON CONFLICT (appointment_code) DO NOTHING;

INSERT INTO doctor_patient_assignments (doctor_id, patient_id, department_id, care_priority, assignment_status)
SELECT doc.user_id, p.patient_id, d.department_id, v.priority, 'Active'
FROM (VALUES
    ('EMPDOC001', 'PT-1001', 'Cardiology', 'High'),
    ('EMPDOC001', 'PT-1003', 'Cardiology', 'Standard'),
    ('EMPDOC001', 'PT-1004', 'Cardiology', 'Critical'),
    ('EMPDOC002', 'PT-1002', 'General Medicine', 'High'),
    ('EMPDOC002', 'PT-1005', 'General Medicine', 'Standard')
) AS v(doc_emp, patient_no, dept_name, priority)
JOIN users doc ON doc.employee_id = v.doc_emp
JOIN patients p ON p.patient_number = v.patient_no
JOIN departments d ON d.department_name = v.dept_name
WHERE NOT EXISTS (
    SELECT 1 FROM doctor_patient_assignments dpa
    WHERE dpa.doctor_id = doc.user_id AND dpa.patient_id = p.patient_id AND dpa.assignment_status = 'Active'
);

INSERT INTO consultations (appointment_id, patient_id, doctor_id, department_id, chief_complaint, clinical_notes, diagnosis, treatment_plan, status)
SELECT a.appointment_id, p.patient_id, doc.user_id, d.department_id, v.complaint, v.notes, v.diagnosis, v.plan, v.status
FROM (VALUES
    ('APT-2026-003', 'PT-1004', 'EMPDOC001', 'Cardiology', 'Acute chest tightness on exertion', 'ECG and cardiac enzyme panel ordered; patient resting comfortably.', 'Suspected unstable angina', 'Antiplatelet protocol and serial ECG observation', 'In Progress'),
    ('APT-2026-001', 'PT-1001', 'EMPDOC001', 'Cardiology', 'Scheduled post-admission cardiology check', 'Reviewing recovery progression and outpatient plan.', 'Recovering post-arrhythmia episode', 'Continue beta-blocker regimen; schedule 2-week clinic review', 'Completed'),
    ('APT-2026-004', 'PT-1002', 'EMPDOC002', 'General Medicine', 'Productive cough and mild dyspnea', 'Lung auscultation improving compared to admission day.', 'Community-acquired bronchitis', 'Complete oral antibiotic course and hydration plan', 'Pending')
) AS v(apt_code, patient_no, doc_emp, dept_name, complaint, notes, diagnosis, plan, status)
JOIN appointments a ON a.appointment_code = v.apt_code
JOIN patients p ON p.patient_number = v.patient_no
JOIN users doc ON doc.employee_id = v.doc_emp
JOIN departments d ON d.department_name = v.dept_name
WHERE NOT EXISTS (
    SELECT 1 FROM consultations c WHERE c.appointment_id = a.appointment_id
);

INSERT INTO doctor_reports (doctor_id, patient_id, consultation_id, report_title, report_type, summary, status)
SELECT doc.user_id, p.patient_id, c.consultation_id, v.title, v.rtype, v.summary, v.status
FROM (VALUES
    ('EMPDOC001', 'PT-1001', 'APT-2026-001', 'Cardiology Progress Summary - PT-1001', 'Progress Note', 'Patient responding well to therapy; cleared for step-down ward monitoring.', 'Finalized'),
    ('EMPDOC001', 'PT-1004', 'APT-2026-003', 'Acute Chest Evaluation Report - PT-1004', 'Diagnostic', 'Initial cardiac workup underway; continuous inpatient monitoring ordered.', 'Draft'),
    ('EMPDOC002', 'PT-1002', 'APT-2026-004', 'Respiratory Therapy Review - PT-1002', 'Lab Review', 'Inflammatory markers trending down; oral transition planned.', 'Reviewed')
) AS v(doc_emp, patient_no, apt_code, title, rtype, summary, status)
JOIN users doc ON doc.employee_id = v.doc_emp
JOIN patients p ON p.patient_number = v.patient_no
JOIN appointments a ON a.appointment_code = v.apt_code
JOIN consultations c ON c.appointment_id = a.appointment_id
WHERE NOT EXISTS (
    SELECT 1 FROM doctor_reports dr WHERE dr.report_title = v.title
);

-- 8. Nurse tables (NO vitals!)
INSERT INTO nursing_tasks (patient_id, admission_id, assigned_nurse_id, department_id, task_title, task_category, description, priority, status, due_at)
SELECT p.patient_id, adm.admission_id, nur.user_id, d.department_id, v.title, v.category, v.description, v.priority, v.status, v.due_at
FROM (VALUES
    ('PT-1001', 'EMPNUR001', 'Cardiology', 'Evening IV Line Dressing Check', 'Wound Care', 'Inspect peripheral cannula site and replace sterile dressing.', 'High', 'Pending', NOW() + INTERVAL '45 minutes'),
    ('PT-1002', 'EMPNUR001', 'General Medicine', 'Assisted Ward Ambulation', 'Mobility Support', 'Assist patient with 10-minute hallway walk and document tolerance.', 'Medium', 'In Progress', NOW() + INTERVAL '1 hour'),
    ('PT-1001', 'EMPNUR001', 'Cardiology', 'Pre-Discharge Care Checklist', 'Discharge Prep', 'Review medication instructions and follow-up schedule with patient.', 'Medium', 'Pending', NOW() + INTERVAL '3 hours'),
    ('PT-1004', 'EMPNUR002', 'Emergency', 'Emergency Bay Comfort & Positioning', 'General Care', 'Maintain semi-Fowler positioning and monitor comfort level.', 'Urgent', 'Pending', NOW() + INTERVAL '20 minutes')
) AS v(patient_no, nur_emp, dept_name, title, category, description, priority, status, due_at)
JOIN patients p ON p.patient_number = v.patient_no
LEFT JOIN admissions adm ON adm.patient_id = p.patient_id AND adm.status = 'Admitted'
JOIN users nur ON nur.employee_id = v.nur_emp
JOIN departments d ON d.department_name = v.dept_name
WHERE NOT EXISTS (
    SELECT 1 FROM nursing_tasks nt WHERE nt.task_title = v.title AND nt.patient_id = p.patient_id
);

INSERT INTO medication_schedule (patient_id, admission_id, prescribed_by, assigned_nurse_id, medication_name, dosage, route, frequency, scheduled_at, status, notes)
SELECT p.patient_id, adm.admission_id, doc.user_id, nur.user_id, v.med_name, v.dosage, v.route, v.frequency, v.scheduled_at, v.status, v.notes
FROM (VALUES
    ('PT-1001', 'EMPDOC001', 'EMPNUR001', 'Metoprolol Tartrate', '25 mg', 'Oral', 'Twice Daily', NOW() + INTERVAL '30 minutes', 'Due', 'Give after light meal'),
    ('PT-1002', 'EMPDOC002', 'EMPNUR001', 'Amoxicillin-Clavulanate', '625 mg', 'Oral', 'Every 8 Hours', NOW() + INTERVAL '1 hour 15 minutes', 'Scheduled', 'Check penicillin allergy clearance before dose'),
    ('PT-1001', 'EMPDOC001', 'EMPNUR001', 'Atorvastatin', '20 mg', 'Oral', 'Once Nightly', NOW() - INTERVAL '4 hours', 'Administered', 'Completed evening round'),
    ('PT-1004', 'EMPDOC001', 'EMPNUR002', 'Clopidogrel', '75 mg', 'Oral', 'Once Daily', NOW() + INTERVAL '15 minutes', 'Due', 'Verify no aspirin allergy conflict')
) AS v(patient_no, doc_emp, nur_emp, med_name, dosage, route, frequency, scheduled_at, status, notes)
JOIN patients p ON p.patient_number = v.patient_no
LEFT JOIN admissions adm ON adm.patient_id = p.patient_id AND adm.status = 'Admitted'
JOIN users doc ON doc.employee_id = v.doc_emp
JOIN users nur ON nur.employee_id = v.nur_emp
WHERE NOT EXISTS (
    SELECT 1 FROM medication_schedule ms
    WHERE ms.patient_id = p.patient_id AND ms.medication_name = v.med_name AND ms.dosage = v.dosage
);

INSERT INTO patient_care_updates (patient_id, admission_id, nurse_id, shift, care_category, summary, follow_up_needed, status)
SELECT p.patient_id, adm.admission_id, nur.user_id, v.shift, v.category, v.summary, v.follow_up, v.status
FROM (VALUES
    ('PT-1001', 'EMPNUR001', 'Morning', 'Progress Note', 'Patient slept well, reports improved comfort and good appetite at breakfast.', FALSE, 'Reviewed'),
    ('PT-1002', 'EMPNUR001', 'Afternoon', 'Nutrition & Hydration', 'Encouraged oral fluid intake; tolerated lunch without nausea.', TRUE, 'Open'),
    ('PT-1004', 'EMPNUR002', 'Afternoon', 'Shift Handover', 'Resting in Emergency Bay E-01; awaiting cardiology consultant review.', TRUE, 'Open')
) AS v(patient_no, nur_emp, shift, category, summary, follow_up, status)
JOIN patients p ON p.patient_number = v.patient_no
LEFT JOIN admissions adm ON adm.patient_id = p.patient_id AND adm.status = 'Admitted'
JOIN users nur ON nur.employee_id = v.nur_emp
WHERE NOT EXISTS (
    SELECT 1 FROM patient_care_updates pcu WHERE pcu.patient_id = p.patient_id AND pcu.summary = v.summary
);

-- 9. Ambulance tables
INSERT INTO ambulances (vehicle_number, call_sign, vehicle_type, assigned_staff_id, department_id, status, current_location)
SELECT v.vehicle_no, v.call_sign, v.vtype, staff.user_id, d.department_id, v.status, v.location
FROM (VALUES
    ('MH-12-ME-101', 'AMB-01', 'ALS', 'EMPAMB001', 'Emergency', 'En Route', 'JM Road Corridor, Pune'),
    ('MH-12-ME-102', 'AMB-02', 'BLS', 'EMPAMB001', 'Emergency', 'Available', 'MediEdge Emergency Bay 2'),
    ('MH-12-ME-103', 'AMB-03', 'ICU Mobile', NULL, 'Emergency', 'Available', 'MediEdge Emergency Bay 3')
) AS v(vehicle_no, call_sign, vtype, emp_id, dept_name, status, location)
LEFT JOIN users staff ON staff.employee_id = v.emp_id
JOIN departments d ON d.department_name = v.dept_name
ON CONFLICT (vehicle_number) DO NOTHING;

INSERT INTO emergency_requests (request_code, patient_id, patient_name, caller_phone, pickup_location, destination_department_id, assigned_ambulance_id, assigned_staff_id, incident_type, priority, status, notes, requested_at, dispatched_at, completed_at)
SELECT v.req_code, p.patient_id, v.pname, v.phone, v.pickup, d.department_id, amb.ambulance_id, staff.user_id, v.incident, v.priority, v.status, v.notes, v.requested_at, v.dispatched_at, v.completed_at
FROM (VALUES
    ('EMR-REQ-001', 'PT-1006', 'Rajesh Iyer', '+91-98222-11001', '18 Senapati Bapat Road, Pune', 'Emergency', 'AMB-01', 'EMPAMB001', 'Acute Stroke Alert', 'Critical', 'En Route', 'Family alerted dispatch; clear access to main gate.', NOW() - INTERVAL '15 minutes', NOW() - INTERVAL '12 minutes', NULL::timestamptz),
    ('EMR-REQ-002', NULL, 'Suresh Kulkarni', '+91-98222-11002', '42 Law College Road, Pune', 'Emergency', 'AMB-02', 'EMPAMB001', 'Minor Road Trauma', 'High', 'Pending', 'Conscious and responsive per caller.', NOW() - INTERVAL '5 minutes', NULL::timestamptz, NULL::timestamptz),
    ('EMR-REQ-003', 'PT-1004', 'Karan Malhotra', '+91-98111-00104', '51 Baner Ave, Pune', 'Cardiology', 'AMB-01', 'EMPAMB001', 'Cardiac Transport', 'Critical', 'Handed Over', 'Completed transport to Emergency Bay E-01.', NOW() - INTERVAL '5 hours 15 minutes', NOW() - INTERVAL '5 hours', NOW() - INTERVAL '4 hours')
) AS v(req_code, patient_no, pname, phone, pickup, dept_name, call_sign, emp_id, incident, priority, status, notes, requested_at, dispatched_at, completed_at)
LEFT JOIN patients p ON p.patient_number = v.patient_no
JOIN departments d ON d.department_name = v.dept_name
LEFT JOIN ambulances amb ON amb.call_sign = v.call_sign
LEFT JOIN users staff ON staff.employee_id = v.emp_id
ON CONFLICT (request_code) DO NOTHING;

INSERT INTO emergency_handover (request_id, ambulance_id, patient_id, handed_over_by, received_by, receiving_department_id, triage_level, clinical_summary, interventions_given, handover_status, handed_over_at, accepted_at)
SELECT er.request_id, amb.ambulance_id, er.patient_id, amb_staff.user_id, rec_doc.user_id, d.department_id, v.triage, v.summary, v.interventions, v.hstatus, v.handed_over_at, v.accepted_at
FROM (VALUES
    ('EMR-REQ-003', 'AMB-01', 'EMPAMB001', 'EMPDOC001', 'Cardiology', 'Immediate', 'Transported with acute chest discomfort; remained alert during transfer.', 'Supplemental oxygen and comfortable supine positioning during transit.', 'Completed', NOW() - INTERVAL '4 hours 10 minutes', NOW() - INTERVAL '4 hours')
) AS v(req_code, call_sign, amb_emp, doc_emp, dept_name, triage, summary, interventions, hstatus, handed_over_at, accepted_at)
JOIN emergency_requests er ON er.request_code = v.req_code
JOIN ambulances amb ON amb.call_sign = v.call_sign
JOIN users amb_staff ON amb_staff.employee_id = v.amb_emp
LEFT JOIN users rec_doc ON rec_doc.employee_id = v.doc_emp
JOIN departments d ON d.department_name = v.dept_name
WHERE NOT EXISTS (
    SELECT 1 FROM emergency_handover eh WHERE eh.request_id = er.request_id
);

INSERT INTO ambulance_status_history (ambulance_id, request_id, previous_status, new_status, location, changed_by, notes)
SELECT amb.ambulance_id, er.request_id, v.prev_status, v.new_status, v.location, u.user_id, v.notes
FROM (VALUES
    ('AMB-01', 'EMR-REQ-001', 'Available', 'Dispatched', 'MediEdge Emergency Bay 1', 'EMPAMB001', 'Dispatched to Senapati Bapat Road'),
    ('AMB-01', 'EMR-REQ-001', 'Dispatched', 'En Route', 'JM Road Corridor, Pune', 'EMPAMB001', 'Navigating moderate traffic')
) AS v(call_sign, req_code, prev_status, new_status, location, emp_id, notes)
JOIN ambulances amb ON amb.call_sign = v.call_sign
LEFT JOIN emergency_requests er ON er.request_code = v.req_code
JOIN users u ON u.employee_id = v.emp_id
WHERE NOT EXISTS (
    SELECT 1 FROM ambulance_status_history ash
    WHERE ash.ambulance_id = amb.ambulance_id AND ash.new_status = v.new_status AND ash.notes = v.notes
);

-- 10. Receptionist tables
INSERT INTO patient_checkins (queue_token, patient_id, appointment_id, department_id, assigned_doctor_id, checked_in_by, visit_reason, priority, queue_status, checked_in_at, called_at)
SELECT v.token, p.patient_id, apt.appointment_id, d.department_id, doc.user_id, rec.user_id, v.reason, v.priority, v.qstatus, v.checked_in_at, v.called_at
FROM (VALUES
    ('Q-101', 'PT-1001', 'APT-2026-001', 'Cardiology', 'EMPDOC001', 'EMPREC001', 'Cardiology follow-up check-in', 'Normal', 'Waiting', NOW() - INTERVAL '20 minutes', NULL::timestamptz),
    ('Q-102', 'PT-1003', 'APT-2026-002', 'Cardiology', 'EMPDOC001', 'EMPREC001', 'Pre-consultation intake', 'Urgent', 'Waiting', NOW() - INTERVAL '10 minutes', NULL::timestamptz),
    ('Q-103', 'PT-1004', 'APT-2026-003', 'Cardiology', 'EMPDOC001', 'EMPREC001', 'Immediate cardiology consultation', 'Emergency', 'In Consultation', NOW() - INTERVAL '45 minutes', NOW() - INTERVAL '30 minutes')
) AS v(token, patient_no, apt_code, dept_name, doc_emp, rec_emp, reason, priority, qstatus, checked_in_at, called_at)
JOIN patients p ON p.patient_number = v.patient_no
LEFT JOIN appointments apt ON apt.appointment_code = v.apt_code
JOIN departments d ON d.department_name = v.dept_name
LEFT JOIN users doc ON doc.employee_id = v.doc_emp
JOIN users rec ON rec.employee_id = v.rec_emp
WHERE NOT EXISTS (
    SELECT 1 FROM patient_checkins pc WHERE pc.queue_token = v.token AND pc.patient_id = p.patient_id
);

INSERT INTO registration_tasks (patient_id, assigned_to, task_title, task_type, description, priority, status, due_at)
SELECT p.patient_id, rec.user_id, v.title, v.ttype, v.description, v.priority, v.status, v.due_at
FROM (VALUES
    ('PT-1003', 'EMPREC001', 'Verify Insurance Policy for Neha Kapoor', 'Insurance Verification', 'Confirm cashless pre-authorization card before consultation.', 'High', 'Pending', NOW() + INTERVAL '1 hour'),
    ('PT-1005', 'EMPREC001', 'Complete Photo ID Verification for Diya Menon', 'ID Verification', 'Scan government ID and update demographic profile.', 'Medium', 'In Progress', NOW() + INTERVAL '2 hours'),
    ('PT-1001', 'EMPREC001', 'Prepare Outpatient Follow-Up Packet', 'Discharge Clearance', 'Schedule 2-week cardiology clinic revisit.', 'Low', 'Pending', NOW() + INTERVAL '4 hours')
) AS v(patient_no, rec_emp, title, ttype, description, priority, status, due_at)
LEFT JOIN patients p ON p.patient_number = v.patient_no
JOIN users rec ON rec.employee_id = v.rec_emp
WHERE NOT EXISTS (
    SELECT 1 FROM registration_tasks rt WHERE rt.task_title = v.title
);

COMMIT;
