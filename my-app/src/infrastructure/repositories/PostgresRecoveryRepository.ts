import {
  CreateOtpInput,
  IRecoveryRepository,
  OtpRecordStatus,
  OtpVerificationRecord,
  PasswordResetTokenRecord,
} from "@/domain/repositories/IRecoveryRepository";
import { query, withTransaction } from "@/infrastructure/database/dbClient";

interface OtpRow {
  verification_id: string;
  user_id: string;
  code_hash: string;
  expires_at: Date;
  verified_at: Date | null;
  invalidated_at: Date | null;
  resend_available_at: Date | null;
  attempts: number;
  status: string;
  created_at: Date;
}

interface ResetTokenRow {
  reset_id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  used_at: Date | null;
  invalidated_at: Date | null;
  created_at: Date;
}

const OTP_SELECT_COLUMNS = `
  verification_id::text AS verification_id,
  user_id::text AS user_id,
  code_hash,
  expires_at,
  verified_at,
  invalidated_at,
  resend_available_at,
  attempts,
  status,
  created_at
`;

const RESET_SELECT_COLUMNS = `
  reset_id::text AS reset_id,
  user_id::text AS user_id,
  token_hash,
  expires_at,
  used_at,
  invalidated_at,
  created_at
`;

function mapOtpRow(row: OtpRow): OtpVerificationRecord {
  const status: OtpRecordStatus =
    row.status === "verified" || row.status === "invalidated" ? row.status : "pending";

  return {
    verificationId: row.verification_id,
    userId: row.user_id,
    codeHash: row.code_hash,
    expiresAt: new Date(row.expires_at),
    verifiedAt: row.verified_at ? new Date(row.verified_at) : null,
    invalidatedAt: row.invalidated_at ? new Date(row.invalidated_at) : null,
    resendAvailableAt: row.resend_available_at ? new Date(row.resend_available_at) : null,
    attempts: row.attempts,
    status,
    createdAt: new Date(row.created_at),
  };
}

function mapResetTokenRow(row: ResetTokenRow): PasswordResetTokenRecord {
  return {
    resetId: row.reset_id,
    userId: row.user_id,
    tokenHash: row.token_hash,
    expiresAt: new Date(row.expires_at),
    usedAt: row.used_at ? new Date(row.used_at) : null,
    invalidatedAt: row.invalidated_at ? new Date(row.invalidated_at) : null,
    createdAt: new Date(row.created_at),
  };
}

/**
 * PostgreSQL implementation of IRecoveryRepository for OTPs and password-reset tokens.
 */
export class PostgresRecoveryRepository implements IRecoveryRepository {
  public async countRecentOtpRequests(
    userId: string,
    windowMinutes: number
  ): Promise<number> {
    const result = await query<{ count: number }>(
      `
        SELECT COUNT(*)::int AS count
        FROM email_verification_codes
        WHERE user_id = $1::bigint
          AND created_at >= NOW() - ($2::int * INTERVAL '1 minute')
      `,
      [userId, windowMinutes]
    );

    return result.rows[0]?.count ?? 0;
  }

  public async findLatestPendingOtpByUserId(
    userId: string
  ): Promise<OtpVerificationRecord | null> {
    const result = await query<OtpRow>(
      `
        SELECT ${OTP_SELECT_COLUMNS}
        FROM email_verification_codes
        WHERE user_id = $1::bigint
          AND verified_at IS NULL
          AND invalidated_at IS NULL
          AND status = 'pending'
        ORDER BY created_at DESC
        LIMIT 1
      `,
      [userId]
    );

    const row = result.rows[0];
    return row ? mapOtpRow(row) : null;
  }

  public async createOtpAndInvalidatePrevious(
    input: CreateOtpInput
  ): Promise<OtpVerificationRecord> {
    return withTransaction(async (client) => {
      await client.query(
        `
          UPDATE email_verification_codes
          SET
            status = 'invalidated',
            invalidated_at = NOW(),
            updated_at = NOW()
          WHERE user_id = $1::bigint
            AND verified_at IS NULL
            AND invalidated_at IS NULL
        `,
        [input.userId]
      );

      const insertRes = await client.query<OtpRow>(
        `
          INSERT INTO email_verification_codes (
            user_id,
            code_hash,
            expires_at,
            resend_available_at,
            attempts,
            status
          )
          VALUES ($1::bigint, $2, $3, $4, 0, 'pending')
          RETURNING ${OTP_SELECT_COLUMNS}
        `,
        [input.userId, input.codeHash, input.expiresAt, input.resendAvailableAt]
      );

      return mapOtpRow(insertRes.rows[0]);
    });
  }

  public async incrementOtpAttempts(
    verificationId: string,
    maxAttempts: number
  ): Promise<OtpVerificationRecord> {
    const result = await query<OtpRow>(
      `
        UPDATE email_verification_codes
        SET
          attempts = attempts + 1,
          status = CASE WHEN attempts + 1 >= $2::int THEN 'invalidated' ELSE status END,
          invalidated_at = CASE WHEN attempts + 1 >= $2::int THEN NOW() ELSE invalidated_at END,
          updated_at = NOW()
        WHERE verification_id = $1::bigint
        RETURNING ${OTP_SELECT_COLUMNS}
      `,
      [verificationId, maxAttempts]
    );

    return mapOtpRow(result.rows[0]);
  }

  public async markOtpExpiredOrInvalidated(verificationId: string): Promise<void> {
    await query(
      `
        UPDATE email_verification_codes
        SET
          status = 'invalidated',
          invalidated_at = NOW(),
          updated_at = NOW()
        WHERE verification_id = $1::bigint
          AND verified_at IS NULL
          AND invalidated_at IS NULL
      `,
      [verificationId]
    );
  }

  public async markOtpVerifiedAndIssueResetToken(params: {
    verificationId: string;
    userId: string;
    resetTokenHash: string;
    resetExpiresAt: Date;
  }): Promise<PasswordResetTokenRecord | null> {
    return withTransaction(async (client) => {
      const otpUpdate = await client.query<{ verification_id: string }>(
        `
          UPDATE email_verification_codes
          SET
            verified_at = NOW(),
            status = 'verified',
            updated_at = NOW()
          WHERE verification_id = $1::bigint
            AND user_id = $2::bigint
            AND verified_at IS NULL
            AND invalidated_at IS NULL
            AND status = 'pending'
            AND expires_at > NOW()
          RETURNING verification_id::text AS verification_id
        `,
        [params.verificationId, params.userId]
      );

      if (otpUpdate.rowCount !== 1) {
        return null;
      }

      await client.query(
        `
          UPDATE password_reset_tokens
          SET
            invalidated_at = NOW(),
            updated_at = NOW()
          WHERE user_id = $1::bigint
            AND used_at IS NULL
            AND invalidated_at IS NULL
        `,
        [params.userId]
      );

      const tokenInsert = await client.query<ResetTokenRow>(
        `
          INSERT INTO password_reset_tokens (
            user_id,
            token_hash,
            expires_at
          )
          VALUES ($1::bigint, $2, $3)
          RETURNING ${RESET_SELECT_COLUMNS}
        `,
        [params.userId, params.resetTokenHash, params.resetExpiresAt]
      );

      return mapResetTokenRow(tokenInsert.rows[0]);
    });
  }

  public async findActiveResetTokenByHash(
    tokenHash: string
  ): Promise<PasswordResetTokenRecord | null> {
    const result = await query<ResetTokenRow>(
      `
        SELECT ${RESET_SELECT_COLUMNS}
        FROM password_reset_tokens
        WHERE token_hash = $1
          AND used_at IS NULL
          AND invalidated_at IS NULL
          AND expires_at > NOW()
        LIMIT 1
      `,
      [tokenHash]
    );

    const row = result.rows[0];
    return row ? mapResetTokenRow(row) : null;
  }

  public async completePasswordReset(params: {
    resetId: string;
    userId: string;
    newPasswordHash: string;
  }): Promise<boolean> {
    return withTransaction(async (client) => {
      const tokenConsume = await client.query<{ reset_id: string }>(
        `
          UPDATE password_reset_tokens
          SET
            used_at = NOW(),
            updated_at = NOW()
          WHERE reset_id = $1::bigint
            AND user_id = $2::bigint
            AND used_at IS NULL
            AND invalidated_at IS NULL
            AND expires_at > NOW()
          RETURNING reset_id::text AS reset_id
        `,
        [params.resetId, params.userId]
      );

      if (tokenConsume.rowCount !== 1) {
        return false;
      }

      await client.query(
        `
          UPDATE users
          SET
            password_hash = $1,
            updated_at = NOW()
          WHERE user_id = $2::bigint
        `,
        [params.newPasswordHash, params.userId]
      );

      await client.query(
        `
          UPDATE password_reset_tokens
          SET
            invalidated_at = NOW(),
            updated_at = NOW()
          WHERE user_id = $1::bigint
            AND used_at IS NULL
            AND invalidated_at IS NULL
        `,
        [params.userId]
      );

      await client.query(
        `
          UPDATE email_verification_codes
          SET
            status = 'invalidated',
            invalidated_at = NOW(),
            updated_at = NOW()
          WHERE user_id = $1::bigint
            AND verified_at IS NULL
            AND invalidated_at IS NULL
        `,
        [params.userId]
      );

      return true;
    });
  }
}
