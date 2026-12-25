import {
  CreateSessionInput,
  ISessionRepository,
  PersistedSession,
} from "@/domain/repositories/ISessionRepository";

/**
 * Stateless session repository adapter used when Supabase Auth manages authentication
 * and the application uses signed HttpOnly JWT cookies without a `public.user_sessions` table.
 */
export class StatelessSessionRepository implements ISessionRepository {
  public async createSession(
    input: CreateSessionInput
  ): Promise<PersistedSession> {
    return {
      sessionId: input.tokenHash.slice(0, 16),
      userId: input.userId,
      tokenHash: input.tokenHash,
      rememberMe: input.rememberMe,
      expiresAt: input.expiresAt,
    };
  }

  public async findActiveSessionByTokenHash(): Promise<PersistedSession | null> {
    return null;
  }

  public async deleteSessionByTokenHash(): Promise<void> {
    // HttpOnly session cookie is cleared by the logout API route.
  }
}
