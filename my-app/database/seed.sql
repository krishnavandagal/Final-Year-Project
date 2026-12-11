
BEGIN;

-- Insert hospital roles
INSERT INTO roles (role_id, role_name, description)
VALUES
(1, 'Admin', 'System and hospital operations administrator'),
(2, 'Doctor', 'Licensed medical practitioner responsible for diagnosis and treatment'),
(3, 'Nurse', 'Clinical nursing staff managing ward care and patient monitoring'),
(4, 'Ambulance', 'Emergency medical transport and pre-hospital response staff'),
(5, 'Receptionist', 'Front-desk staff managing patient registration and admissions')
ON CONFLICT (role_id) DO UPDATE SET
    role_name = EXCLUDED.role_name,
    description = EXCLUDED.description;

-- Insert hospital departments
INSERT INTO departments (department_id, department_name, description)
VALUES
(1, 'Administration', 'Hospital administration, operations, and system governance'),
(2, 'General Medicine', 'General internal medicine and outpatient/inpatient care'),
(3, 'Emergency', 'Emergency triage, trauma, and acute response department'),
(4, 'Nursing', 'Central nursing services and inpatient ward coordination'),
(5, 'Cardiology', 'Cardiovascular diagnosis, treatment, and intensive care'),
(6, 'Neurology', 'Neurological diagnosis, stroke care, and neuro-monitoring')
ON CONFLICT (department_id) DO UPDATE SET
    department_name = EXCLUDED.department_name,
    description = EXCLUDED.description;

-- Synchronize ID sequences
SELECT setval(pg_get_serial_sequence('roles', 'role_id'),
              (SELECT MAX(role_id) FROM roles));

SELECT setval(pg_get_serial_sequence('departments', 'department_id'),
              (SELECT MAX(department_id) FROM departments));

COMMIT;
