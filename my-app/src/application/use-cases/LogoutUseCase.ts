import { ISessionRepository } from "@/domain/repositories/ISessionRepository";
import { ISessionManager } from "@/application/interfaces/ISessionManager";

/**
 * Invalidates an active server-side session record in PostgreSQL.
 */
export class LogoutUseCase {
  constructor(
    private readonly sessionRepository: ISessionRepository,
    private readonly sessionManager: ISessionManager
  ) {}

  public async execute(token: string | undefined): Promise<void> {
    if (!token) {
      return;
    }

    const tokenHash = this.sessionManager.hashToken(token);
    await this.sessionRepository.deleteSessionByTokenHash(tokenHash);
  }
}
