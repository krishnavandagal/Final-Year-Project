import { createClient } from "@supabase/supabase-js";
import { AuthUserRecord } from "@/domain/entities/AuthUser";
import { IUserRepository } from "@/domain/repositories/IUserRepository";

interface SupabaseUserRow {
  user_id: number;
  auth_uid: string | null;
  employee_id: string;
  full_name: string;
  email: string;
  role_id: number;
  department_id: number;
  email_verified: boolean;
  is_active: boolean;
  roles: { role_name: string } | { role_name: string }[] | null;
  departments: { department_name: string } | { department_name: string }[] | null;
}

const USER_SELECT_FIELDS = `
  user_id,
  auth_uid,
  employee_id,
  full_name,
  email,
  role_id,
  department_id,
  email_verified,
  is_active,
  roles ( role_name ),
  departments ( department_name )
`;

function extractRelationName(
  relation: { role_name?: string; department_name?: string } | Array<{ role_name?: string; department_name?: string }> | null,
  field: "role_name" | "department_name"
): string {
  if (!relation) return "";
  if (Array.isArray(relation)) {
    return relation[0]?.[field] ?? "";
  }
  return relation[field] ?? "";
}

function mapSupabaseUserRow(row: SupabaseUserRow): AuthUserRecord {
  return {
    userId: String(row.user_id),
    authUid: row.auth_uid,
    employeeId: row.employee_id,
    fullName: row.full_name,
    email: row.email,
    passwordHash: "",
    roleId: String(row.role_id),
    roleName: extractRelationName(row.roles, "role_name"),
    departmentId: String(row.department_id),
    departmentName: extractRelationName(row.departments, "department_name"),
    emailVerified: Boolean(row.email_verified),
    isActive: Boolean(row.is_active),
  };
}

function createServerSupabaseClient(accessToken?: string) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey || supabaseKey.includes("YOUR_ACTUAL")) {
    throw new Error(
      "Supabase client is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in my-app/.env.local."
    );
  }

  const headers: Record<string, string> = {};
  if (accessToken && !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers,
    },
  });
}

/**
 * Supabase JS client implementation of IUserRepository.
 * Uses Supabase REST API (`@supabase/supabase-js`) instead of direct `pg` connections.
 * Never selects or exposes `password_hash`.
 */
export class SupabaseUserRepository implements IUserRepository {
  public async findByEmployeeId(employeeId: string): Promise<AuthUserRecord | null> {
    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase
      .from("users")
      .select(USER_SELECT_FIELDS)
      .ilike("employee_id", employeeId.trim())
      .limit(1)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to fetch user by employee ID: ${error.message}`);
    }
    return data ? mapSupabaseUserRow(data as unknown as SupabaseUserRow) : null;
  }

  public async findByEmail(email: string): Promise<AuthUserRecord | null> {
    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase
      .from("users")
      .select(USER_SELECT_FIELDS)
      .ilike("email", email.trim())
      .limit(1)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to fetch user by email: ${error.message}`);
    }
    return data ? mapSupabaseUserRow(data as unknown as SupabaseUserRow) : null;
  }

  public async findById(
    userId: string,
    accessToken?: string
  ): Promise<AuthUserRecord | null> {
    const numericId = Number(userId);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }

    const supabase = createServerSupabaseClient(accessToken);
    const { data, error } = await supabase
      .from("users")
      .select(USER_SELECT_FIELDS)
      .eq("user_id", numericId)
      .limit(1)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to fetch user by ID: ${error.message}`);
    }
    return data ? mapSupabaseUserRow(data as unknown as SupabaseUserRow) : null;
  }

  public async findByAuthUid(
    authUid: string,
    accessToken?: string
  ): Promise<AuthUserRecord | null> {
    const supabase = createServerSupabaseClient(accessToken);
    const { data, error } = await supabase
      .from("users")
      .select(USER_SELECT_FIELDS)
      .eq("auth_uid", authUid.trim())
      .limit(1)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to fetch user by auth_uid: ${error.message}`);
    }
    return data ? mapSupabaseUserRow(data as unknown as SupabaseUserRow) : null;
  }

  public async syncEmailVerifiedByAuthUid(
    authUid: string,
    emailVerified: boolean,
    accessToken?: string
  ): Promise<void> {
    const supabase = createServerSupabaseClient(accessToken);
    const { error } = await supabase
      .from("users")
      .update({
        email_verified: emailVerified,
        updated_at: new Date().toISOString(),
      })
      .eq("auth_uid", authUid.trim());

    if (error) {
      console.warn(
        "Unable to sync email_verified status on public.users:",
        error.message
      );
    }
  }
}
