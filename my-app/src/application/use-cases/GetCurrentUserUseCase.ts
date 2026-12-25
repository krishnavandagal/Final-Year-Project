import { AuthenticatedUserProfile, toSafeUserProfile } from "@/domain/entities/AuthUser";
import { ISessionRepository } from "@/domain/repositories/ISessionRepository";
import { IUserRepository } from "@/domain/repositories/IUserRepository";
import { ISessionManager } from "@/application/interfaces/ISessionManager";

export interface GetCurrentUserOptions {
  requireEmailVerification: boolean;
  requirePersistedSession?: boolean;
}

/**
 * Verifies the active HttpOnly session token against its cryptographic signature,
 * optional PostgreSQL session store, and the live `public.users` record.
 */
export class GetCurrentUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly sessionRepository: ISessionRepository,
    private readonly sessionManager: ISessionManager,
    private readonly options: GetCurrentUserOptions = {
      requireEmailVerification: true,
      requirePersistedSession: false,
    }
  ) {}

  public async execute(token: string | undefined): Promise<AuthenticatedUserProfile | null> {
    if (!token) {
      return null;
    }

    const payload = await this.sessionManager.verifySessionToken(token);
    if (!payload) {
      return null;
    }

    if (this.options.requirePersistedSession) {
      const tokenHash = this.sessionManager.hashToken(token);
      const activeSession = await this.sessionRepository.findActiveSessionByTokenHash(
        tokenHash
      );
      if (!activeSession || activeSession.userId !== payload.userId) {
        return null;
      }
    }

    const userRecord = await this.userRepository.findById(payload.userId);
    if (!userRecord || !userRecord.isActive) {
      return null;
    }

    if (payload.authUid && userRecord.authUid !== payload.authUid) {
      return null;
    }

    if (this.options.requireEmailVerification && !userRecord.emailVerified) {
      return null;
    }

    return toSafeUserProfile(userRecord);
  }
}
