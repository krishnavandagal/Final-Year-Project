import { AuthUserRecord } from "@/domain/entities/AuthUser";

/**
 * Persistence contract for retrieving MediEdge AI staff accounts.
 */
export interface IUserRepository {
  findByEmployeeId(employeeId: string): Promise<AuthUserRecord | null>;
  findByEmail(email: string): Promise<AuthUserRecord | null>;
  findById(userId: string): Promise<AuthUserRecord | null>;
}
