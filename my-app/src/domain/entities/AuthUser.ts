/**
 * Safe authenticated user profile exposed to Presentation and API consumers.
 * Never includes passwordHash or internal credential secrets.
 */
export interface AuthenticatedUserProfile {
  userId: string;
  authUid: string | null;
  employeeId: string;
  fullName: string;
  email: string;
  roleId: string;
  roleName: string;
  departmentId: string;
  departmentName: string;
  emailVerified: boolean;
  isActive: boolean;
}

/**
 * Full domain user record loaded by persistence repositories for authentication.
 */
export interface AuthUserRecord extends AuthenticatedUserProfile {
  passwordHash: string;
}

/**
 * Strips sensitive credential fields to produce a safe public profile.
 */
export function toSafeUserProfile(record: AuthUserRecord): AuthenticatedUserProfile {
  return {
    userId: record.userId,
    authUid: record.authUid,
    employeeId: record.employeeId,
    fullName: record.fullName,
    email: record.email,
    roleId: record.roleId,
    roleName: record.roleName,
    departmentId: record.departmentId,
    departmentName: record.departmentName,
    emailVerified: record.emailVerified,
    isActive: record.isActive,
  };
}
