export type OtpRecordStatus = "pending" | "verified" | "invalidated";

export interface OtpVerificationRecord {
  verificationId: string;
  userId: string;
  codeHash: string;
  expiresAt: Date;
  verifiedAt: Date | null;
  invalidatedAt: Date | null;
  resendAvailableAt: Date | null;
  attempts: number;
  status: OtpRecordStatus;
  createdAt: Date;
}

export interface PasswordResetTokenRecord {
  resetId: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  invalidatedAt: Date | null;
  createdAt: Date;
}

export interface CreateOtpInput {
  userId: string;
  codeHash: string;
  expiresAt: Date;
  resendAvailableAt: Date;
}

/**
 * Persistence contract for OTP verification codes and password-reset authorization tokens.
 */
export interface IRecoveryRepository {
  countRecentOtpRequests(userId: string, windowMinutes: number): Promise<number>;
  findLatestPendingOtpByUserId(userId: string): Promise<OtpVerificationRecord | null>;
  createOtpAndInvalidatePrevious(input: CreateOtpInput): Promise<OtpVerificationRecord>;
  incrementOtpAttempts(verificationId: string, maxAttempts: number): Promise<OtpVerificationRecord>;
  markOtpExpiredOrInvalidated(verificationId: string): Promise<void>;
  markOtpVerifiedAndIssueResetToken(params: {
    verificationId: string;
    userId: string;
    resetTokenHash: string;
    resetExpiresAt: Date;
  }): Promise<PasswordResetTokenRecord | null>;
  findActiveResetTokenByHash(tokenHash: string): Promise<PasswordResetTokenRecord | null>;
  completePasswordReset(params: {
    resetId: string;
    userId: string;
    newPasswordHash: string;
  }): Promise<boolean>;
}
