import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";

export type DashboardRoleKey =
  | "admin"
  | "doctor"
  | "nurse"
  | "ambulance"
  | "receptionist";

export const DASHBOARD_ROUTES: Record<DashboardRoleKey, string> = {
  admin: "/dashboard/admin",
  doctor: "/dashboard/doctor",
  nurse: "/dashboard/nurse",
  ambulance: "/dashboard/ambulance",
  receptionist: "/dashboard/receptionist",
};

const ROLE_NAME_MAP: Record<string, DashboardRoleKey> = {
  admin: "admin",
  doctor: "doctor",
  nurse: "nurse",
  ambulance: "ambulance",
  "ambulance staff": "ambulance",
  receptionist: "receptionist",
};

const ROLE_ID_MAP: Record<string, DashboardRoleKey> = {
  "1": "admin",
  "2": "doctor",
  "3": "nurse",
  "4": "ambulance",
  "5": "receptionist",
};

/**
 * Resolves the canonical dashboard role key from an authenticated user's roleName or roleId.
 */
export function resolveDashboardRole(
  user: Pick<AuthenticatedUserProfile, "roleName" | "roleId">
): DashboardRoleKey | null {
  const byName = ROLE_NAME_MAP[user.roleName.trim().toLowerCase()];
  if (byName) {
    return byName;
  }
  return ROLE_ID_MAP[user.roleId.trim()] ?? null;
}

/**
 * Returns the authorized dashboard route for a given authenticated user.
 */
export function getDashboardPathForUser(
  user: Pick<AuthenticatedUserProfile, "roleName" | "roleId">
): string {
  const roleKey = resolveDashboardRole(user);
  return roleKey ? DASHBOARD_ROUTES[roleKey] : "/login";
}
