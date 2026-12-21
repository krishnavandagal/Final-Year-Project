-- ============================================================================
-- MediEdge AI - Role-Based Dashboards Database Schema Extension
-- Database: final_year_project_db (PostgreSQL)
--
-- Reuses existing core tables from database/schema.sql:
--   - roles, permissions, role_permissions, departments, users, staff_profiles
--   - patients, beds, admissions, bed_assignments, emergency_records
--   - generated_reports, audit_logs
--
-- Non-destructive & idempotent:
--   - Uses IF NOT EXISTS, ADD COLUMN IF NOT EXISTS, and CREATE OR REPLACE.
--   - Does NOT create duplicate users, staff, roles, beds, or auth tables.
--   - Does NOT create a patient_vitals table or vital-sign columns.
-- ============================================================================

BEGIN;

-- Ensure updated_at trigger helper exists
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 1. SAFE EXTENSIONS TO EXISTING REUSED TABLES
-- ============================================================================

ALTER TABLE departments
    ADD COLUMN IF NOT EXISTS department_code VARCHAR(20),
    ADD COLUMN IF NOT EXISTS head_user_id BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE staff_profiles
    ADD COLUMN IF NOT EXISTS shift_status VARCHAR(30) NOT NULL DEFAULT 'On Duty';

DO $$
BEGIN
    ALTER TABLE staff_profiles
        ADD CONSTRAINT chk_staff_profiles_shift_status
        CHECK (shift_status IN ('On Duty', 'Off Duty', 'On Break', 'On Call', 'On Leave'));
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE beds
    ADD COLUMN IF NOT EXISTS department_id BIGINT REFERENCES departments (department_id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_beds_department_id
    ON beds (department_id);

CREATE OR REPLACE TRIGGER trg_beds_updated_at
    BEFORE UPDATE ON beds
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

-- ============================================================================
-- 2. ADMIN DASHBOARD TABLES
-- (Reuses existing audit_logs, beds, bed_assignments, admissions, departments, users)
-- ============================================================================

CREATE TABLE IF NOT EXISTS system_notifications (
    notification_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    target_role_id  BIGINT REFERENCES roles (role_id) ON DELETE CASCADE,
    target_user_id  BIGINT REFERENCES users (user_id) ON DELETE CASCADE,
    title           VARCHAR(200) NOT NULL,
    message         TEXT NOT NULL,
    severity        VARCHAR(20) NOT NULL DEFAULT 'Info',
    category        VARCHAR(60) NOT NULL DEFAULT 'System',
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    read_at         TIMESTAMPTZ,
    created_by      BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_system_notifications_severity CHECK (
        severity IN ('Info', 'Warning', 'Critical', 'Success')
    ),
    CONSTRAINT chk_system_notifications_read_at CHECK (
        read_at IS NULL OR read_at >= created_at
    )
);

CREATE TABLE IF NOT EXISTS hospital_activities (
    activity_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_user_id BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    department_id BIGINT REFERENCES departments (department_id) ON DELETE SET NULL,
    activity_type VARCHAR(80) NOT NULL,
    title         VARCHAR(200) NOT NULL,
    description   TEXT NOT NULL,
    severity      VARCHAR(20) NOT NULL DEFAULT 'Normal',
    entity_type   VARCHAR(80),
    entity_id     BIGINT,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_hospital_activities_severity CHECK (
        severity IN ('Normal', 'High', 'Urgent', 'Critical')
    )
);

-- ============================================================================
-- 3. DOCTOR DASHBOARD TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS appointments (
    appointment_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    appointment_code VARCHAR(50) NOT NULL UNIQUE,
    patient_id       BIGINT NOT NULL REFERENCES patients (patient_id) ON DELETE RESTRICT,
    doctor_id        BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    department_id    BIGINT NOT NULL REFERENCES departments (department_id) ON DELETE RESTRICT,
    scheduled_start  TIMESTAMPTZ NOT NULL,
    scheduled_end    TIMESTAMPTZ,
    visit_type       VARCHAR(40) NOT NULL DEFAULT 'Consultation',
    reason           TEXT NOT NULL,
    status           VARCHAR(30) NOT NULL DEFAULT 'Scheduled',
    notes            TEXT,
    created_by       BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_appointments_visit_type CHECK (
        visit_type IN ('Consultation', 'Follow-Up', 'Emergency', 'Procedure', 'Telehealth')
    ),
    CONSTRAINT chk_appointments_status CHECK (
        status IN ('Scheduled', 'Checked-In', 'In Progress', 'Completed', 'Cancelled', 'No Show')
    ),
    CONSTRAINT chk_appointments_time CHECK (
        scheduled_end IS NULL OR scheduled_end >= scheduled_start
    )
);

CREATE TABLE IF NOT EXISTS doctor_patient_assignments (
    assignment_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    doctor_id         BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    patient_id        BIGINT NOT NULL REFERENCES patients (patient_id) ON DELETE RESTRICT,
    department_id     BIGINT REFERENCES departments (department_id) ON DELETE SET NULL,
    admission_id      BIGINT REFERENCES admissions (admission_id) ON DELETE SET NULL,
    care_priority     VARCHAR(20) NOT NULL DEFAULT 'Standard',
    assignment_status VARCHAR(30) NOT NULL DEFAULT 'Active',
    assigned_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ended_at          TIMESTAMPTZ,
    CONSTRAINT chk_dpa_care_priority CHECK (
        care_priority IN ('Critical', 'High', 'Standard', 'Low')
    ),
    CONSTRAINT chk_dpa_status CHECK (
        assignment_status IN ('Active', 'Discharged', 'Transferred', 'Completed')
    ),
    CONSTRAINT chk_dpa_ended_at CHECK (
        ended_at IS NULL OR ended_at >= assigned_at
    )
);

CREATE TABLE IF NOT EXISTS consultations (
    consultation_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    appointment_id  BIGINT REFERENCES appointments (appointment_id) ON DELETE SET NULL,
    patient_id      BIGINT NOT NULL REFERENCES patients (patient_id) ON DELETE RESTRICT,
    doctor_id       BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    department_id   BIGINT REFERENCES departments (department_id) ON DELETE SET NULL,
    chief_complaint TEXT NOT NULL,
    clinical_notes  TEXT,
    diagnosis       TEXT,
    treatment_plan  TEXT,
    status          VARCHAR(30) NOT NULL DEFAULT 'Pending',
    consulted_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_consultations_status CHECK (
        status IN ('Pending', 'In Progress', 'Completed', 'Follow-Up Required')
    )
);

CREATE TABLE IF NOT EXISTS doctor_reports (
    report_id       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    doctor_id       BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    patient_id      BIGINT NOT NULL REFERENCES patients (patient_id) ON DELETE RESTRICT,
    consultation_id BIGINT REFERENCES consultations (consultation_id) ON DELETE SET NULL,
    report_title    VARCHAR(200) NOT NULL,
    report_type     VARCHAR(60) NOT NULL,
    summary         TEXT NOT NULL,
    status          VARCHAR(30) NOT NULL DEFAULT 'Draft',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_doctor_reports_type CHECK (
        report_type IN ('Diagnostic', 'Discharge Summary', 'Lab Review', 'Progress Note', 'Referral')
    ),
    CONSTRAINT chk_doctor_reports_status CHECK (
        status IN ('Draft', 'Finalized', 'Reviewed')
    )
);

-- ============================================================================
-- 4. NURSE DASHBOARD TABLES
-- (NO patient_vitals table; NO vital-sign columns)
-- ============================================================================

CREATE TABLE IF NOT EXISTS nursing_tasks (
    task_id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id        BIGINT NOT NULL REFERENCES patients (patient_id) ON DELETE RESTRICT,
    admission_id      BIGINT REFERENCES admissions (admission_id) ON DELETE SET NULL,
    assigned_nurse_id BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    department_id     BIGINT REFERENCES departments (department_id) ON DELETE SET NULL,
    task_title        VARCHAR(200) NOT NULL,
    task_category     VARCHAR(60) NOT NULL DEFAULT 'General Care',
    description       TEXT,
    priority          VARCHAR(20) NOT NULL DEFAULT 'Medium',
    status            VARCHAR(30) NOT NULL DEFAULT 'Pending',
    due_at            TIMESTAMPTZ NOT NULL,
    completed_at      TIMESTAMPTZ,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_nursing_tasks_category CHECK (
        task_category IN ('General Care', 'Medication Prep', 'Mobility Support', 'Wound Care', 'Discharge Prep', 'Assessment')
    ),
    CONSTRAINT chk_nursing_tasks_priority CHECK (
        priority IN ('Urgent', 'High', 'Medium', 'Low')
    ),
    CONSTRAINT chk_nursing_tasks_status CHECK (
        status IN ('Pending', 'In Progress', 'Completed', 'Deferred', 'Cancelled')
    ),
    CONSTRAINT chk_nursing_tasks_completed_at CHECK (
        completed_at IS NULL OR completed_at >= created_at
    )
);

CREATE TABLE IF NOT EXISTS medication_schedule (
    schedule_id       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id        BIGINT NOT NULL REFERENCES patients (patient_id) ON DELETE RESTRICT,
    admission_id      BIGINT REFERENCES admissions (admission_id) ON DELETE SET NULL,
    prescribed_by     BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    assigned_nurse_id BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    medication_name   VARCHAR(150) NOT NULL,
    dosage            VARCHAR(80) NOT NULL,
    route             VARCHAR(50) NOT NULL DEFAULT 'Oral',
    frequency         VARCHAR(80) NOT NULL,
    scheduled_at      TIMESTAMPTZ NOT NULL,
    administered_at   TIMESTAMPTZ,
    administered_by   BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    status            VARCHAR(30) NOT NULL DEFAULT 'Scheduled',
    notes             TEXT,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_medication_schedule_route CHECK (
        route IN ('Oral', 'IV', 'IM', 'Subcutaneous', 'Topical', 'Inhalation')
    ),
    CONSTRAINT chk_medication_schedule_status CHECK (
        status IN ('Scheduled', 'Due', 'Administered', 'Held', 'Missed')
    )
);

CREATE TABLE IF NOT EXISTS patient_care_updates (
    care_update_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id       BIGINT NOT NULL REFERENCES patients (patient_id) ON DELETE RESTRICT,
    admission_id     BIGINT REFERENCES admissions (admission_id) ON DELETE SET NULL,
    nurse_id         BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    shift            VARCHAR(20) NOT NULL DEFAULT 'Morning',
    care_category    VARCHAR(60) NOT NULL DEFAULT 'Progress Note',
    summary          TEXT NOT NULL,
    follow_up_needed BOOLEAN NOT NULL DEFAULT FALSE,
    status           VARCHAR(30) NOT NULL DEFAULT 'Open',
    created_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_patient_care_updates_shift CHECK (
        shift IN ('Morning', 'Afternoon', 'Night')
    ),
    CONSTRAINT chk_patient_care_updates_category CHECK (
        care_category IN ('Progress Note', 'Hygiene & Comfort', 'Nutrition & Hydration', 'Mobility', 'Patient Response', 'Shift Handover')
    ),
    CONSTRAINT chk_patient_care_updates_status CHECK (
        status IN ('Open', 'Reviewed', 'Resolved')
    )
);

-- ============================================================================
-- 5. AMBULANCE DASHBOARD TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS ambulances (
    ambulance_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    vehicle_number    VARCHAR(40) NOT NULL UNIQUE,
    call_sign         VARCHAR(40) NOT NULL UNIQUE,
    vehicle_type      VARCHAR(40) NOT NULL DEFAULT 'ALS',
    assigned_staff_id BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    department_id     BIGINT REFERENCES departments (department_id) ON DELETE SET NULL,
    status            VARCHAR(30) NOT NULL DEFAULT 'Available',
    current_location  VARCHAR(200),
    last_updated_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_ambulances_vehicle_type CHECK (
        vehicle_type IN ('ALS', 'BLS', 'ICU Mobile', 'Neonatal')
    ),
    CONSTRAINT chk_ambulances_status CHECK (
        status IN ('Available', 'Dispatched', 'En Route', 'On Scene', 'Transporting', 'At Hospital', 'Maintenance')
    )
);

CREATE TABLE IF NOT EXISTS emergency_requests (
    request_id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_code              VARCHAR(50) NOT NULL UNIQUE,
    emergency_record_id       BIGINT REFERENCES emergency_records (emergency_id) ON DELETE SET NULL,
    patient_id                BIGINT REFERENCES patients (patient_id) ON DELETE SET NULL,
    patient_name              VARCHAR(150) NOT NULL,
    caller_phone              VARCHAR(30),
    pickup_location           TEXT NOT NULL,
    destination_department_id BIGINT REFERENCES departments (department_id) ON DELETE SET NULL,
    assigned_ambulance_id     BIGINT REFERENCES ambulances (ambulance_id) ON DELETE SET NULL,
    assigned_staff_id         BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    incident_type             VARCHAR(100) NOT NULL,
    priority                  VARCHAR(20) NOT NULL DEFAULT 'High',
    status                    VARCHAR(30) NOT NULL DEFAULT 'Pending',
    notes                     TEXT,
    requested_at              TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    dispatched_at             TIMESTAMPTZ,
    completed_at              TIMESTAMPTZ,
    updated_at                TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_emergency_requests_priority CHECK (
        priority IN ('Critical', 'High', 'Medium', 'Low')
    ),
    CONSTRAINT chk_emergency_requests_status CHECK (
        status IN ('Pending', 'Dispatched', 'En Route', 'On Scene', 'Transporting', 'Arrived', 'Handed Over', 'Cancelled')
    ),
    CONSTRAINT chk_emergency_requests_dispatched_at CHECK (
        dispatched_at IS NULL OR dispatched_at >= requested_at
    ),
    CONSTRAINT chk_emergency_requests_completed_at CHECK (
        completed_at IS NULL OR completed_at >= requested_at
    )
);

CREATE TABLE IF NOT EXISTS emergency_handover (
    handover_id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    request_id              BIGINT NOT NULL REFERENCES emergency_requests (request_id) ON DELETE CASCADE,
    ambulance_id            BIGINT NOT NULL REFERENCES ambulances (ambulance_id) ON DELETE RESTRICT,
    patient_id              BIGINT REFERENCES patients (patient_id) ON DELETE SET NULL,
    handed_over_by          BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    received_by             BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    receiving_department_id BIGINT REFERENCES departments (department_id) ON DELETE SET NULL,
    triage_level            VARCHAR(30) NOT NULL DEFAULT 'Urgent',
    clinical_summary        TEXT NOT NULL,
    interventions_given     TEXT,
    handover_status         VARCHAR(30) NOT NULL DEFAULT 'Pending',
    handed_over_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    accepted_at             TIMESTAMPTZ,
    CONSTRAINT chk_emergency_handover_triage CHECK (
        triage_level IN ('Immediate', 'Emergent', 'Urgent', 'Non-Urgent')
    ),
    CONSTRAINT chk_emergency_handover_status CHECK (
        handover_status IN ('Pending', 'Accepted', 'Completed')
    ),
    CONSTRAINT chk_emergency_handover_accepted_at CHECK (
        accepted_at IS NULL OR accepted_at >= handed_over_at
    )
);

CREATE TABLE IF NOT EXISTS ambulance_status_history (
    history_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ambulance_id    BIGINT NOT NULL REFERENCES ambulances (ambulance_id) ON DELETE CASCADE,
    request_id      BIGINT REFERENCES emergency_requests (request_id) ON DELETE SET NULL,
    previous_status VARCHAR(30),
    new_status      VARCHAR(30) NOT NULL,
    location        VARCHAR(200),
    changed_by      BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    notes           TEXT,
    changed_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_ambulance_history_new_status CHECK (
        new_status IN ('Available', 'Dispatched', 'En Route', 'On Scene', 'Transporting', 'At Hospital', 'Maintenance')
    )
);

-- ============================================================================
-- 6. RECEPTIONIST DASHBOARD TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS patient_checkins (
    checkin_id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    queue_token        VARCHAR(30) NOT NULL,
    patient_id         BIGINT NOT NULL REFERENCES patients (patient_id) ON DELETE RESTRICT,
    appointment_id     BIGINT REFERENCES appointments (appointment_id) ON DELETE SET NULL,
    department_id      BIGINT NOT NULL REFERENCES departments (department_id) ON DELETE RESTRICT,
    assigned_doctor_id BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    checked_in_by      BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    visit_reason       TEXT NOT NULL,
    priority           VARCHAR(20) NOT NULL DEFAULT 'Normal',
    queue_status       VARCHAR(30) NOT NULL DEFAULT 'Waiting',
    checked_in_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    called_at          TIMESTAMPTZ,
    completed_at       TIMESTAMPTZ,
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_patient_checkins_priority CHECK (
        priority IN ('Emergency', 'Urgent', 'Normal')
    ),
    CONSTRAINT chk_patient_checkins_status CHECK (
        queue_status IN ('Waiting', 'In Consultation', 'Completed', 'Cancelled', 'No Show')
    ),
    CONSTRAINT chk_patient_checkins_called_at CHECK (
        called_at IS NULL OR called_at >= checked_in_at
    ),
    CONSTRAINT chk_patient_checkins_completed_at CHECK (
        completed_at IS NULL OR completed_at >= checked_in_at
    )
);

CREATE TABLE IF NOT EXISTS registration_tasks (
    task_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id   BIGINT REFERENCES patients (patient_id) ON DELETE SET NULL,
    assigned_to  BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    task_title   VARCHAR(200) NOT NULL,
    task_type    VARCHAR(60) NOT NULL DEFAULT 'Registration',
    description  TEXT,
    priority     VARCHAR(20) NOT NULL DEFAULT 'Medium',
    status       VARCHAR(30) NOT NULL DEFAULT 'Pending',
    due_at       TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_registration_tasks_type CHECK (
        task_type IN ('Registration', 'Insurance Verification', 'ID Verification', 'Appointment Scheduling', 'Discharge Clearance', 'Follow-Up')
    ),
    CONSTRAINT chk_registration_tasks_priority CHECK (
        priority IN ('Urgent', 'High', 'Medium', 'Low')
    ),
    CONSTRAINT chk_registration_tasks_status CHECK (
        status IN ('Pending', 'In Progress', 'Completed', 'Cancelled')
    ),
    CONSTRAINT chk_registration_tasks_completed_at CHECK (
        completed_at IS NULL OR completed_at >= created_at
    )
);

-- ============================================================================
-- 7. INDEXES FOR PERFORMANCE & UNIQUENESS
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_system_notifications_role_unread
    ON system_notifications (target_role_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_system_notifications_user_unread
    ON system_notifications (target_user_id, is_read, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_hospital_activities_created_at
    ON hospital_activities (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_hospital_activities_department
    ON hospital_activities (department_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_appointments_doctor_start
    ON appointments (doctor_id, scheduled_start);
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id
    ON appointments (patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_status_start
    ON appointments (status, scheduled_start);

CREATE UNIQUE INDEX IF NOT EXISTS idx_dpa_active_doctor_patient
    ON doctor_patient_assignments (doctor_id, patient_id)
    WHERE assignment_status = 'Active';
CREATE INDEX IF NOT EXISTS idx_dpa_doctor_status
    ON doctor_patient_assignments (doctor_id, assignment_status);
CREATE INDEX IF NOT EXISTS idx_dpa_patient_id
    ON doctor_patient_assignments (patient_id);

CREATE INDEX IF NOT EXISTS idx_consultations_doctor_time
    ON consultations (doctor_id, consulted_at DESC);
CREATE INDEX IF NOT EXISTS idx_consultations_patient_id
    ON consultations (patient_id);
CREATE INDEX IF NOT EXISTS idx_consultations_status
    ON consultations (status);

CREATE INDEX IF NOT EXISTS idx_doctor_reports_doctor_created
    ON doctor_reports (doctor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_doctor_reports_patient_id
    ON doctor_reports (patient_id);

CREATE INDEX IF NOT EXISTS idx_nursing_tasks_nurse_status_due
    ON nursing_tasks (assigned_nurse_id, status, due_at);
CREATE INDEX IF NOT EXISTS idx_nursing_tasks_patient_id
    ON nursing_tasks (patient_id);

CREATE INDEX IF NOT EXISTS idx_medication_schedule_nurse_status_time
    ON medication_schedule (assigned_nurse_id, status, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_medication_schedule_patient_id
    ON medication_schedule (patient_id);

CREATE INDEX IF NOT EXISTS idx_patient_care_updates_nurse_time
    ON patient_care_updates (nurse_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_patient_care_updates_patient_id
    ON patient_care_updates (patient_id);

CREATE INDEX IF NOT EXISTS idx_ambulances_staff_status
    ON ambulances (assigned_staff_id, status);
CREATE INDEX IF NOT EXISTS idx_emergency_requests_staff_status
    ON emergency_requests (assigned_staff_id, status, priority);
CREATE INDEX IF NOT EXISTS idx_emergency_requests_ambulance_status
    ON emergency_requests (assigned_ambulance_id, status);
CREATE INDEX IF NOT EXISTS idx_emergency_handover_request_id
    ON emergency_handover (request_id);
CREATE INDEX IF NOT EXISTS idx_emergency_handover_staff_time
    ON emergency_handover (handed_over_by, handed_over_at DESC);
CREATE INDEX IF NOT EXISTS idx_ambulance_status_history_ambulance_time
    ON ambulance_status_history (ambulance_id, changed_at DESC);

CREATE INDEX IF NOT EXISTS idx_patient_checkins_status_time
    ON patient_checkins (queue_status, checked_in_at DESC);
CREATE INDEX IF NOT EXISTS idx_patient_checkins_patient_id
    ON patient_checkins (patient_id);
CREATE INDEX IF NOT EXISTS idx_registration_tasks_assignee_status
    ON registration_tasks (assigned_to, status, due_at);

-- ============================================================================
-- 8. UPDATED_AT TRIGGERS FOR NEW TABLES
-- ============================================================================

CREATE OR REPLACE TRIGGER trg_appointments_updated_at
    BEFORE UPDATE ON appointments
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_consultations_updated_at
    BEFORE UPDATE ON consultations
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_doctor_reports_updated_at
    BEFORE UPDATE ON doctor_reports
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_nursing_tasks_updated_at
    BEFORE UPDATE ON nursing_tasks
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_medication_schedule_updated_at
    BEFORE UPDATE ON medication_schedule
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_patient_care_updates_updated_at
    BEFORE UPDATE ON patient_care_updates
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_emergency_requests_updated_at
    BEFORE UPDATE ON emergency_requests
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_patient_checkins_updated_at
    BEFORE UPDATE ON patient_checkins
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_registration_tasks_updated_at
    BEFORE UPDATE ON registration_tasks
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

COMMIT;
