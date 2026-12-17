import {
  CreateSessionInput,
  ISessionRepository,
  PersistedSession,
} from "@/domain/repositories/ISessionRepository";
import { query } from "@/infrastructure/database/dbClient";

interface SessionRow {
  session_id: string;
  user_id: string;
  token_hash: string;
  remember_me: boolean;
  expires_at: Date;
}

function mapSessionRow(row: SessionRow): PersistedSession {
  return {
    sessionId: row.session_id,
    userId: row.user_id,
    tokenHash: row.token_hash,
    rememberMe: row.remember_me,
    expiresAt: new Date(row.expires_at),
  };
}

/**
 * PostgreSQL implementation of ISessionRepository persisting active session hashes.
 */
export class PostgresSessionRepository implements ISessionRepository {
  public async createSession(input: CreateSessionInput): Promise<PersistedSession> {
    const result = await query<SessionRow>(
      `
        INSERT INTO user_sessions (user_id, token_hash, remember_me, expires_at)
        VALUES ($1::bigint, $2, $3, $4)
        RETURNING
          session_id::text AS session_id,
          user_id::text AS user_id,
          token_hash,
          remember_me,
          expires_at
      `,
      [input.userId, input.tokenHash, input.rememberMe, input.expiresAt]
    );

    return mapSessionRow(result.rows[0]);
  }

  public async findActiveSessionByTokenHash(tokenHash: string): Promise<PersistedSession | null> {
    const result = await query<SessionRow>(
      `
        SELECT
          session_id::text AS session_id,
          user_id::text AS user_id,
          token_hash,
          remember_me,
          expires_at
        FROM user_sessions
        WHERE token_hash = $1
          AND expires_at > NOW()
        LIMIT 1
      `,
      [tokenHash]
    );

    const row = result.rows[0];
    return row ? mapSessionRow(row) : null;
  }

  public async deleteSessionByTokenHash(tokenHash: string): Promise<void> {
    await query("DELETE FROM user_sessions WHERE token_hash = $1", [tokenHash]);
  }
}
