export interface PersistedSession {
  sessionId: string;
  userId: string;
  tokenHash: string;
  rememberMe: boolean;
  expiresAt: Date;
}

export interface CreateSessionInput {
  userId: string;
  tokenHash: string;
  rememberMe: boolean;
  expiresAt: Date;
}

/**
 * Persistence contract for server-side user sessions.
 */
export interface ISessionRepository {
  createSession(input: CreateSessionInput): Promise<PersistedSession>;
  findActiveSessionByTokenHash(tokenHash: string): Promise<PersistedSession | null>;
  deleteSessionByTokenHash(tokenHash: string): Promise<void>;
}
