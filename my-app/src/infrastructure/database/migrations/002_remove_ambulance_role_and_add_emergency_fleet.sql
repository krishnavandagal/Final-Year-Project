-- Migration: 002_remove_ambulance_role_and_add_emergency_fleet.sql
-- 1. Safely decommission the Ambulance role while preserving existing user & historical records.
-- 2. Create PostgreSQL-backed ambulance_fleet and emergency_requests tables.

DO $$
DECLARE
  v_ambulance_role_id BIGINT;
  v_fallback_role_id BIGINT;
BEGIN
  SELECT role_id INTO v_ambulance_role_id
  FROM public.roles
  WHERE LOWER(role_name) = 'ambulance'
  LIMIT 1;

  IF v_ambulance_role_id IS NOT NULL THEN
    -- Preserve historical user records by deactivating old Ambulance accounts
    -- and clearing active sessions before removing the Ambulance role.
    DELETE FROM public.user_sessions
    WHERE user_id IN (
      SELECT user_id FROM public.users WHERE role_id = v_ambulance_role_id
    );

    SELECT role_id INTO v_fallback_role_id
    FROM public.roles
    WHERE LOWER(role_name) = 'receptionist'
    LIMIT 1;

    IF v_fallback_role_id IS NULL THEN
      SELECT role_id INTO v_fallback_role_id
      FROM public.roles
      WHERE role_id <> v_ambulance_role_id
      ORDER BY role_id
      LIMIT 1;
    END IF;

    INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, details)
    SELECT
      u.user_id,
      'ROLE_DECOMMISSIONED_DEACTIVATE_USER',
      'users',
      u.user_id,
      jsonb_build_object(
        'previous_role_id', v_ambulance_role_id,
        'previous_role_name', 'Ambulance',
        'employee_id', u.employee_id,
        'reason', 'Ambulance role removed; account deactivated safely'
      )
    FROM public.users u
    WHERE u.role_id = v_ambulance_role_id;

    UPDATE public.users
    SET
      is_active = false,
      role_id = v_fallback_role_id,
      updated_at = CURRENT_TIMESTAMP
    WHERE role_id = v_ambulance_role_id;

    DELETE FROM public.role_permissions WHERE role_id = v_ambulance_role_id;
    DELETE FROM public.roles WHERE role_id = v_ambulance_role_id;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.ambulance_fleet (
  ambulance_id BIGSERIAL PRIMARY KEY,
  vehicle_number VARCHAR(32) NOT NULL UNIQUE,
  availability_status VARCHAR(24) NOT NULL DEFAULT 'Available'
    CONSTRAINT chk_ambulance_availability_status
    CHECK (availability_status IN ('Available', 'On Duty', 'Out of Service')),
  current_assignment_id BIGINT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.emergency_requests (
  request_id BIGSERIAL PRIMARY KEY,
  patient_name VARCHAR(150) NOT NULL,
  patient_identifier VARCHAR(64) NULL,
  contact_number VARCHAR(32) NOT NULL,
  emergency_type VARCHAR(32) NOT NULL
    CONSTRAINT chk_emergency_request_type
    CHECK (emergency_type IN ('Accident', 'Cardiac', 'Medical', 'Other')),
  priority VARCHAR(16) NOT NULL
    CONSTRAINT chk_emergency_request_priority
    CHECK (priority IN ('Critical', 'High', 'Medium')),
  emergency_details TEXT NULL,
  pickup_location VARCHAR(255) NOT NULL,
  hospital_destination VARCHAR(255) NOT NULL,
  additional_instructions TEXT NULL,
  request_status VARCHAR(24) NOT NULL DEFAULT 'Pending'
    CONSTRAINT chk_emergency_request_status
    CHECK (request_status IN ('Pending', 'Assigned', 'In Transit', 'Completed', 'Cancelled')),
  assigned_ambulance_id BIGINT NULL
    REFERENCES public.ambulance_fleet(ambulance_id) ON DELETE SET NULL,
  requested_by BIGINT NOT NULL
    REFERENCES public.users(user_id),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMPTZ NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_schema = 'public'
      AND table_name = 'ambulance_fleet'
      AND constraint_name = 'fk_ambulance_fleet_current_assignment'
  ) THEN
    ALTER TABLE public.ambulance_fleet
      ADD CONSTRAINT fk_ambulance_fleet_current_assignment
      FOREIGN KEY (current_assignment_id)
      REFERENCES public.emergency_requests(request_id)
      ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_ambulance_fleet_status
  ON public.ambulance_fleet (availability_status);

CREATE INDEX IF NOT EXISTS idx_emergency_requests_status_priority
  ON public.emergency_requests (request_status, priority, requested_at DESC);

CREATE INDEX IF NOT EXISTS idx_emergency_requests_assigned_ambulance
  ON public.emergency_requests (assigned_ambulance_id)
  WHERE assigned_ambulance_id IS NOT NULL;

-- Seed initial ambulance fleet only when empty
INSERT INTO public.ambulance_fleet (vehicle_number, availability_status)
SELECT v.vehicle_number, v.availability_status
FROM (
  VALUES
    ('MH-12-ME-101', 'Available'),
    ('MH-12-ME-102', 'Available'),
    ('MH-12-ME-103', 'Available'),
    ('MH-12-ME-104', 'On Duty'),
    ('MH-12-ME-105', 'Out of Service')
) AS v(vehicle_number, availability_status)
WHERE NOT EXISTS (SELECT 1 FROM public.ambulance_fleet);

-- Seed initial emergency requests only when empty
DO $$
DECLARE
  v_seed_user_id BIGINT;
  v_on_duty_amb_id BIGINT;
  v_assigned_req_id BIGINT;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.emergency_requests) THEN
    SELECT user_id INTO v_seed_user_id
    FROM public.users
    WHERE is_active = true
    ORDER BY user_id
    LIMIT 1;

    SELECT ambulance_id INTO v_on_duty_amb_id
    FROM public.ambulance_fleet
    WHERE availability_status = 'On Duty'
    ORDER BY ambulance_id
    LIMIT 1;

    IF v_seed_user_id IS NOT NULL THEN
      INSERT INTO public.emergency_requests (
        patient_name, patient_identifier, contact_number,
        emergency_type, priority, emergency_details,
        pickup_location, hospital_destination, additional_instructions,
        request_status, assigned_ambulance_id, requested_by
      )
      VALUES
        (
          'Ramesh Verma', 'P72481', '+91 9823011223',
          'Accident', 'Critical', 'Road traffic collision on NH-48; trauma kit required.',
          'NH-48, Near Dehu Road', 'MediEdge Hospital ER', 'Inform trauma team at gate 2.',
          'Assigned', v_on_duty_amb_id, v_seed_user_id
        )
      RETURNING request_id INTO v_assigned_req_id;

      IF v_on_duty_amb_id IS NOT NULL AND v_assigned_req_id IS NOT NULL THEN
        UPDATE public.ambulance_fleet
        SET current_assignment_id = v_assigned_req_id
        WHERE ambulance_id = v_on_duty_amb_id;
      END IF;

      INSERT INTO public.emergency_requests (
        patient_name, patient_identifier, contact_number,
        emergency_type, priority, emergency_details,
        pickup_location, hospital_destination, additional_instructions,
        request_status, requested_by
      )
      VALUES
        (
          'Sunita Joshi', NULL, '+91 9823044556',
          'Cardiac', 'High', 'Acute chest pain and shortness of breath.',
          'Sector 24, Pradhikaran', 'MediEdge Cardiac Care Unit', 'Oxygen support needed on arrival.',
          'Pending', v_seed_user_id
        ),
        (
          'Karan Kulkarni', 'P72490', '+91 9765012345',
          'Medical', 'Medium', 'Scheduled inter-facility transfer for neuro observation.',
          'Sassoon General Ward 3', 'MediEdge Neurology Wing', 'Wheelchair and stretcher access.',
          'Pending', v_seed_user_id
        );
    END IF;
  END IF;
END $$;
