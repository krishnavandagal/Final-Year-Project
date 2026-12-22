import { AuthenticatedUserProfile, toSafeUserProfile } from "@/domain/entities/AuthUser";
import { ISessionRepository } from "@/domain/repositories/ISessionRepository";
import { IUserRepository } from "@/domain/repositories/IUserRepository";
import { resolveDashboardRole } from "@/domain/value-objects/DashboardRole";
import { ISessionManager } from "@/application/interfaces/ISessionManager";

export interface GetCurrentUserOptions {
  requireEmailVerification: boolean;
}

/**
 * Verifies the active session token against both cryptographic signature and PostgreSQL storage.
 */
export class GetCurrentUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly sessionRepository: ISessionRepository,
    private readonly sessionManager: ISessionManager,
    private readonly options: GetCurrentUserOptions = { requireEmailVerification: true }
  ) {}

  public async execute(token: string | undefined): Promise<AuthenticatedUserProfile | null> {
    if (!token) {
      return null;
    }

    const payload = await this.sessionManager.verifySessionToken(token);
    if (!payload) {
      return null;
    }

    const tokenHash = this.sessionManager.hashToken(token);
    const activeSession = await this.sessionRepository.findActiveSessionByTokenHash(tokenHash);
    if (!activeSession || activeSession.userId !== payload.userId) {
      return null;
    }

    const userRecord = await this.userRepository.findById(activeSession.userId);
    if (!userRecord || !userRecord.isActive || !resolveDashboardRole(userRecord)) {
      return null;
    }

    if (this.options.requireEmailVerification && !userRecord.emailVerified) {
      return null;
    }

    return toSafeUserProfile(userRecord);
  }
}
