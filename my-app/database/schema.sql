-- ============================================================================
-- MediEdge AI - PostgreSQL 19 Database Schema
-- Project: MediEdge AI – Smart Hospital Operations Powered by Local AI Intelligence
--
-- Prerequisites:
--   1. PostgreSQL 19 is running on localhost:5432 (or configured DB_HOST/DB_PORT).
--   2. Target database `final_year_project_db` already exists.
--   3. Connected user has CREATE, INDEX, TRIGGER, and INSERT privileges on schema `public`.
--
-- Safety:
--   - Uses IF NOT EXISTS, CREATE OR REPLACE, and ON CONFLICT DO NOTHING.
--   - Does NOT drop, overwrite, or delete existing tables or data.
--   - Wrapped in a transaction (BEGIN / COMMIT) for atomic execution.
-- ============================================================================

BEGIN;

-- ============================================================================
-- 1. SHARED TRIGGER FUNCTIONS
-- ============================================================================

-- Automatically refresh `updated_at` timestamp on row updates.
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Prevent reuse or post-expiry verification of email verification OTP codes.
CREATE OR REPLACE FUNCTION enforce_email_verification_code_rules()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.verified_at IS NOT NULL THEN
        RAISE EXCEPTION 'Email verification code (%) has already been used.', OLD.verification_id;
    END IF;

    IF NEW.verified_at IS NOT NULL THEN
        IF NEW.verified_at > OLD.expires_at THEN
            RAISE EXCEPTION 'Email verification code (%) has expired.', OLD.verification_id;
        END IF;

        IF OLD.attempts >= 5 THEN
            RAISE EXCEPTION 'Maximum verification attempts exceeded for code (%).', OLD.verification_id;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Prevent reuse or post-expiry redemption of password reset tokens.
CREATE OR REPLACE FUNCTION enforce_password_reset_token_rules()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.used_at IS NOT NULL THEN
        RAISE EXCEPTION 'Password reset token (%) has already been used.', OLD.reset_id;
    END IF;

    IF NEW.used_at IS NOT NULL AND NEW.used_at > OLD.expires_at THEN
        RAISE EXCEPTION 'Password reset token (%) has expired.', OLD.reset_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 2. A. AUTHENTICATION AND SECURITY TABLES
-- ============================================================================

-- 1. roles
CREATE TABLE IF NOT EXISTS roles (
    role_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    role_name   VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. permissions
CREATE TABLE IF NOT EXISTS permissions (
    permission_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    permission_name VARCHAR(100) NOT NULL UNIQUE,
    description     TEXT
);

-- 3. role_permissions
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id       BIGINT NOT NULL REFERENCES roles (role_id) ON DELETE CASCADE,
    permission_id BIGINT NOT NULL REFERENCES permissions (permission_id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 4. departments
CREATE TABLE IF NOT EXISTS departments (
    department_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    description     TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 5. users
CREATE TABLE IF NOT EXISTS users (
    user_id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    employee_id    VARCHAR(50) NOT NULL UNIQUE,
    full_name      VARCHAR(150) NOT NULL,
    email          VARCHAR(255) NOT NULL UNIQUE,
    password_hash  VARCHAR(255) NOT NULL,
    role_id        BIGINT NOT NULL REFERENCES roles (role_id) ON DELETE RESTRICT,
    department_id  BIGINT NOT NULL REFERENCES departments (department_id) ON DELETE RESTRICT,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_users_employee_id_nonempty CHECK (char_length(trim(employee_id)) > 0),
    CONSTRAINT chk_users_email_nonempty CHECK (char_length(trim(email)) > 0)
);

-- 6. staff_profiles
CREATE TABLE IF NOT EXISTS staff_profiles (
    staff_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id       BIGINT NOT NULL UNIQUE REFERENCES users (user_id) ON DELETE CASCADE,
    phone         VARCHAR(30),
    designation   VARCHAR(100),
    qualification VARCHAR(150),
    joining_date  DATE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 7. email_verification_codes
CREATE TABLE IF NOT EXISTS email_verification_codes (
    verification_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
    code_hash       VARCHAR(255) NOT NULL,
    expires_at      TIMESTAMPTZ NOT NULL,
    verified_at     TIMESTAMPTZ,
    attempts        INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_email_verification_attempts CHECK (attempts >= 0 AND attempts <= 5),
    CONSTRAINT chk_email_verification_expiry CHECK (expires_at > created_at),
    CONSTRAINT chk_email_verification_verified_before_expiry CHECK (
        verified_at IS NULL OR verified_at <= expires_at
    )
);

-- 8. password_reset_tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    reset_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    BIGINT NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at    TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_password_reset_expiry CHECK (expires_at > created_at),
    CONSTRAINT chk_password_reset_used_before_expiry CHECK (
        used_at IS NULL OR used_at <= expires_at
    )
);

-- 9. user_sessions
CREATE TABLE IF NOT EXISTS user_sessions (
    session_id  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     BIGINT NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
    token_hash  VARCHAR(255) NOT NULL UNIQUE,
    remember_me BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at  TIMESTAMPTZ NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_user_sessions_expiry CHECK (expires_at > created_at)
);

-- ============================================================================
-- 3. B. HOSPITAL MANAGEMENT TABLES
-- ============================================================================

-- 10. patients
CREATE TABLE IF NOT EXISTS patients (
    patient_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_number VARCHAR(50) NOT NULL UNIQUE,
    full_name      VARCHAR(150) NOT NULL,
    date_of_birth  DATE NOT NULL,
    gender         VARCHAR(20) NOT NULL,
    phone          VARCHAR(30),
    email          VARCHAR(255),
    address        TEXT,
    blood_group    VARCHAR(10),
    allergies      TEXT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_patients_gender CHECK (
        LOWER(gender) IN ('male', 'female', 'other', 'unknown')
    ),
    CONSTRAINT chk_patients_blood_group CHECK (
        blood_group IS NULL OR blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')
    )
);

-- 11. beds
CREATE TABLE IF NOT EXISTS beds (
    bed_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ward_name   VARCHAR(100) NOT NULL,
    room_number VARCHAR(30) NOT NULL,
    bed_number  VARCHAR(30) NOT NULL,
    bed_type    VARCHAR(50) NOT NULL,
    status      VARCHAR(30) NOT NULL DEFAULT 'Available',
    CONSTRAINT uq_beds_location UNIQUE (ward_name, room_number, bed_number),
    CONSTRAINT chk_beds_type CHECK (
        bed_type IN ('General', 'ICU', 'NICU', 'Emergency', 'Private', 'Semi-Private', 'Isolation', 'Maternity')
    ),
    CONSTRAINT chk_beds_status CHECK (
        status IN ('Available', 'Occupied', 'Maintenance', 'Reserved', 'Cleaning')
    )
);

-- 12. admissions
CREATE TABLE IF NOT EXISTS admissions (
    admission_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id       BIGINT NOT NULL REFERENCES patients (patient_id) ON DELETE RESTRICT,
    admitted_by      BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    admission_date   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    discharge_date   TIMESTAMPTZ,
    admission_reason TEXT NOT NULL,
    status           VARCHAR(30) NOT NULL DEFAULT 'Admitted',
    CONSTRAINT chk_admissions_discharge_date CHECK (
        discharge_date IS NULL OR discharge_date >= admission_date
    ),
    CONSTRAINT chk_admissions_status CHECK (
        status IN ('Admitted', 'Discharged', 'Transferred', 'Cancelled')
    )
);

-- 13. bed_assignments
CREATE TABLE IF NOT EXISTS bed_assignments (
    assignment_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    admission_id  BIGINT NOT NULL REFERENCES admissions (admission_id) ON DELETE CASCADE,
    bed_id        BIGINT NOT NULL REFERENCES beds (bed_id) ON DELETE RESTRICT,
    assigned_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    released_at   TIMESTAMPTZ,
    CONSTRAINT chk_bed_assignments_released_at CHECK (
        released_at IS NULL OR released_at >= assigned_at
    )
);

-- 14. emergency_records
CREATE TABLE IF NOT EXISTS emergency_records (
    emergency_id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id     BIGINT NOT NULL REFERENCES patients (patient_id) ON DELETE RESTRICT,
    reported_by    BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    emergency_type VARCHAR(100) NOT NULL,
    priority       VARCHAR(20) NOT NULL,
    description    TEXT NOT NULL,
    status         VARCHAR(30) NOT NULL DEFAULT 'Open',
    created_at     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at    TIMESTAMPTZ,
    CONSTRAINT chk_emergency_priority CHECK (
        priority IN ('Critical', 'High', 'Medium', 'Low')
    ),
    CONSTRAINT chk_emergency_status CHECK (
        status IN ('Open', 'In Progress', 'Resolved', 'Escalated', 'Cancelled')
    ),
    CONSTRAINT chk_emergency_resolved_at CHECK (
        resolved_at IS NULL OR resolved_at >= created_at
    )
);

-- ============================================================================
-- 4. C. LOCAL AI ASSISTANT TABLES
-- ============================================================================

-- 15. knowledge_documents
CREATE TABLE IF NOT EXISTS knowledge_documents (
    document_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    category    VARCHAR(100) NOT NULL,
    file_path   TEXT,
    content     TEXT NOT NULL,
    uploaded_by BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 16. ai_conversations
CREATE TABLE IF NOT EXISTS ai_conversations (
    conversation_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL DEFAULT 'New Conversation',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 17. ai_messages
CREATE TABLE IF NOT EXISTS ai_messages (
    message_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    conversation_id BIGINT NOT NULL REFERENCES ai_conversations (conversation_id) ON DELETE CASCADE,
    sender_type     VARCHAR(20) NOT NULL,
    message_content TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_ai_messages_sender_type CHECK (
        sender_type IN ('user', 'assistant', 'system')
    )
);

-- ============================================================================
-- 5. D. HOSPITAL ADMINISTRATION TABLES
-- ============================================================================

-- 18. generated_reports
CREATE TABLE IF NOT EXISTS generated_reports (
    report_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    report_title VARCHAR(255) NOT NULL,
    report_type  VARCHAR(100) NOT NULL,
    generated_by BIGINT NOT NULL REFERENCES users (user_id) ON DELETE RESTRICT,
    report_data  JSONB NOT NULL DEFAULT '{}'::jsonb,
    file_path    TEXT,
    generated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 19. audit_logs
CREATE TABLE IF NOT EXISTS audit_logs (
    log_id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     BIGINT REFERENCES users (user_id) ON DELETE SET NULL,
    action      VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id   BIGINT,
    details     JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 6. INDEXES AND UNIQUENESS GUARANTEES
-- ============================================================================

-- Role permissions reverse lookup
CREATE INDEX IF NOT EXISTS idx_role_permissions_permission_id
    ON role_permissions (permission_id);

-- Users lookup indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower
    ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_role_id
    ON users (role_id);
CREATE INDEX IF NOT EXISTS idx_users_department_id
    ON users (department_id);
CREATE INDEX IF NOT EXISTS idx_users_is_active
    ON users (is_active);

-- Verification codes & password resets & sessions
CREATE INDEX IF NOT EXISTS idx_email_verification_codes_active
    ON email_verification_codes (user_id, expires_at)
    WHERE verified_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id
    ON password_reset_tokens (user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_active
    ON password_reset_tokens (user_id, expires_at)
    WHERE used_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id
    ON user_sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at
    ON user_sessions (expires_at);

-- Patients lookup indexes
CREATE INDEX IF NOT EXISTS idx_patients_full_name
    ON patients (full_name);
CREATE INDEX IF NOT EXISTS idx_patients_phone
    ON patients (phone);
CREATE INDEX IF NOT EXISTS idx_patients_email
    ON patients (email);

-- Beds lookup indexes
CREATE INDEX IF NOT EXISTS idx_beds_status
    ON beds (status);
CREATE INDEX IF NOT EXISTS idx_beds_ward_type
    ON beds (ward_name, bed_type);

-- Admissions indexes & single-active-admission rule per patient
CREATE UNIQUE INDEX IF NOT EXISTS idx_admissions_one_active_per_patient
    ON admissions (patient_id)
    WHERE status = 'Admitted';
CREATE INDEX IF NOT EXISTS idx_admissions_patient_id
    ON admissions (patient_id);
CREATE INDEX IF NOT EXISTS idx_admissions_admitted_by
    ON admissions (admitted_by);
CREATE INDEX IF NOT EXISTS idx_admissions_status
    ON admissions (status);
CREATE INDEX IF NOT EXISTS idx_admissions_date
    ON admissions (admission_date);

-- Bed assignments indexes & duplicate active assignment prevention
-- Ensures each bed has at most one active assignment AND each active admission occupies at most one bed.
CREATE UNIQUE INDEX IF NOT EXISTS idx_bed_assignments_active_bed
    ON bed_assignments (bed_id)
    WHERE released_at IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_bed_assignments_active_admission
    ON bed_assignments (admission_id)
    WHERE released_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_bed_assignments_admission_id
    ON bed_assignments (admission_id);
CREATE INDEX IF NOT EXISTS idx_bed_assignments_bed_id
    ON bed_assignments (bed_id);

-- Emergency records lookup indexes
CREATE INDEX IF NOT EXISTS idx_emergency_records_patient_id
    ON emergency_records (patient_id);
CREATE INDEX IF NOT EXISTS idx_emergency_records_reported_by
    ON emergency_records (reported_by);
CREATE INDEX IF NOT EXISTS idx_emergency_records_status_priority
    ON emergency_records (status, priority);
CREATE INDEX IF NOT EXISTS idx_emergency_records_created_at
    ON emergency_records (created_at);

-- Local AI assistant indexes
CREATE INDEX IF NOT EXISTS idx_knowledge_documents_category
    ON knowledge_documents (category);
CREATE INDEX IF NOT EXISTS idx_knowledge_documents_is_active
    ON knowledge_documents (is_active);
CREATE INDEX IF NOT EXISTS idx_knowledge_documents_uploaded_by
    ON knowledge_documents (uploaded_by);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_id
    ON ai_conversations (user_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_updated_at
    ON ai_conversations (updated_at);

CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation_created
    ON ai_messages (conversation_id, created_at);

-- Administration indexes
CREATE INDEX IF NOT EXISTS idx_generated_reports_type
    ON generated_reports (report_type);
CREATE INDEX IF NOT EXISTS idx_generated_reports_generated_by
    ON generated_reports (generated_by);
CREATE INDEX IF NOT EXISTS idx_generated_reports_generated_at
    ON generated_reports (generated_at);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id
    ON audit_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity
    ON audit_logs (entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
    ON audit_logs (created_at);

-- ============================================================================
-- 7. TRIGGERS
-- ============================================================================

CREATE OR REPLACE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_patients_updated_at
    BEFORE UPDATE ON patients
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_ai_conversations_updated_at
    BEFORE UPDATE ON ai_conversations
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE TRIGGER trg_email_verification_codes_no_reuse
    BEFORE UPDATE ON email_verification_codes
    FOR EACH ROW
    EXECUTE FUNCTION enforce_email_verification_code_rules();

CREATE OR REPLACE TRIGGER trg_password_reset_tokens_no_reuse
    BEFORE UPDATE ON password_reset_tokens
    FOR EACH ROW
    EXECUTE FUNCTION enforce_password_reset_token_rules();

-- ============================================================================
-- 8. INITIAL REFERENCE DATA
-- ============================================================================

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

COMMIT;

SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

SELECT *FROM patients;
SELECT *FROM roles;

SELECT
    table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;

SELECT
    table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'public'
AND (
    column_name ILIKE '%email%'
    OR column_name ILIKE '%password%'
    OR column_name ILIKE '%role%'
    OR column_name ILIKE '%employee%'
    OR column_name ILIKE '%username%'
    OR column_name ILIKE '%status%'
)
ORDER BY table_name, ordinal_position;

SELECT
    table_name,
    column_name,
    data_type,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
AND table_name IN ('users', 'roles')
ORDER BY table_name, ordinal_position;

SELECT
    employee_id,
    email,
    password_hash
FROM users;

SELECT * FROM users;
