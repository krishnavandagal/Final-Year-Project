import { AuthUserRecord } from "@/domain/entities/AuthUser";

/**
 * Persistence contract for retrieving and synchronizing MediEdge AI staff accounts.
 */
export interface IUserRepository {
  findByEmployeeId(employeeId: string): Promise<AuthUserRecord | null>;
  findByEmail(email: string): Promise<AuthUserRecord | null>;
  findById(userId: string, accessToken?: string): Promise<AuthUserRecord | null>;
  findByAuthUid(authUid: string, accessToken?: string): Promise<AuthUserRecord | null>;
  syncEmailVerifiedByAuthUid(
    authUid: string,
    emailVerified: boolean,
    accessToken?: string
  ): Promise<void>;
}
