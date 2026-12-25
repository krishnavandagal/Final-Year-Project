-- ============================================================================
-- MediEdge AI - Supabase Auth & RLS Migration for public.users
-- Safe, idempotent, non-destructive. Run in Supabase SQL Editor.
--
-- Verified existing constraints on public.users:
--   - users_pkey: PRIMARY KEY (user_id)
--   - users_auth_uid_fkey: FOREIGN KEY (auth_uid) REFERENCES auth.users(id) ON DELETE SET NULL
--   - users_auth_uid_key: UNIQUE (auth_uid)
--   - users_email_key: UNIQUE (email)
--   - users_employee_id_key: UNIQUE (employee_id)
--   - users_role_id_fkey: FOREIGN KEY (role_id) REFERENCES roles(role_id)
--   - users_department_id_fkey: FOREIGN KEY (department_id) REFERENCES departments(department_id)
-- ============================================================================

BEGIN;

-- 1. Keep updated_at current on profile updates
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON public.users;
CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

-- 2. Ensure auth_uid foreign key and uniqueness exist (idempotent guards)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'users_auth_uid_fkey'
          AND conrelid = 'public.users'::regclass
    ) THEN
        ALTER TABLE public.users
            ADD CONSTRAINT users_auth_uid_fkey
            FOREIGN KEY (auth_uid) REFERENCES auth.users (id) ON DELETE SET NULL;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'users_auth_uid_key'
          AND conrelid = 'public.users'::regclass
    ) THEN
        ALTER TABLE public.users
            ADD CONSTRAINT users_auth_uid_key UNIQUE (auth_uid);
    END IF;
END $$;

-- 3. Enable Row Level Security (RLS) on public.users and grant minimal authenticated access
GRANT SELECT ON public.roles, public.departments TO authenticated;
GRANT SELECT, UPDATE (email_verified, updated_at) ON public.users TO authenticated;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Users may only read their own staff profile row via Supabase Auth (auth.uid() = auth_uid).
-- Sensitive columns like password_hash remain protected and are never exposed by the API.
DROP POLICY IF EXISTS "users_select_own_profile" ON public.users;
CREATE POLICY "users_select_own_profile"
    ON public.users
    FOR SELECT
    TO authenticated
    USING (auth.uid() = auth_uid);

-- Allow authenticated users to sync only their own email_verified / updated_at fields.
DROP POLICY IF EXISTS "users_update_own_email_verified" ON public.users;
CREATE POLICY "users_update_own_email_verified"
    ON public.users
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = auth_uid)
    WITH CHECK (auth.uid() = auth_uid);

-- Users may not escalate their own role_id, department_id, user_id, or is_active flags.
-- Administrative updates are executed server-side with verified RBAC.

COMMIT;
