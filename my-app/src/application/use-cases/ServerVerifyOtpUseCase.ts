import { VerifyOtpResponseDto } from "@/application/dto/RecoveryDto";
import { IOtpCryptoService } from "@/application/interfaces/IOtpCryptoService";
import { IRecoveryRepository } from "@/domain/repositories/IRecoveryRepository";
import { IUserRepository } from "@/domain/repositories/IUserRepository";
import { isValidEmailAddress } from "@/domain/value-objects/EmailMask";
import { OtpCode } from "@/domain/value-objects/OtpCode";

export const MAX_OTP_ATTEMPTS = 5;
export const RESET_AUTHORIZATION_MINUTES = 10;

export interface ServerVerifyOtpResult extends VerifyOtpResponseDto {
  statusCode: 200 | 400 | 401 | 410 | 429;
  resetAuthorizationCookie?: {
    token: string;
    maxAgeSeconds: number;
  };
}

/**
 * Server-side application use case verifying a 6-digit OTP against PostgreSQL
 * and issuing a single-use, short-lived password-reset authorization token.
 */
export class ServerVerifyOtpUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly recoveryRepository: IRecoveryRepository,
    private readonly otpCrypto: IOtpCryptoService
  ) {}

  public async execute(rawEmail: string, rawCode: string): Promise<ServerVerifyOtpResult> {
    const email = rawEmail.trim().toLowerCase();
    if (!isValidEmailAddress(email)) {
      return {
        status: "validation_error",
        statusCode: 400,
        verified: false,
        message: "Please provide a valid registered email address.",
      };
    }

    const otpValidation = OtpCode.validate(rawCode);
    if (!otpValidation.isValid) {
      return {
        status: "validation_error",
        statusCode: 400,
        verified: false,
        message: otpValidation.error ?? "Please enter a valid 6-digit verification code.",
      };
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user || !user.isActive) {
      return {
        status: "invalid_otp",
        statusCode: 401,
        verified: false,
        message: "Invalid or expired verification code.",
      };
    }

    const pendingOtp = await this.recoveryRepository.findLatestPendingOtpByUserId(user.userId);
    if (!pendingOtp || pendingOtp.status !== "pending" || pendingOtp.verifiedAt || pendingOtp.invalidatedAt) {
      return {
        status: "invalid_otp",
        statusCode: 401,
        verified: false,
        message: "No active verification code found. Please request a new code.",
      };
    }

    if (pendingOtp.expiresAt.getTime() <= Date.now()) {
      await this.recoveryRepository.markOtpExpiredOrInvalidated(pendingOtp.verificationId);
      return {
        status: "expired_otp",
        statusCode: 410,
        verified: false,
        message: "This verification code has expired. Please request a new code.",
      };
    }

    if (pendingOtp.attempts >= MAX_OTP_ATTEMPTS) {
      await this.recoveryRepository.markOtpExpiredOrInvalidated(pendingOtp.verificationId);
      return {
        status: "rate_limited",
        statusCode: 429,
        verified: false,
        attemptsRemaining: 0,
        message: "Maximum verification attempts exceeded. Please request a new code.",
      };
    }

    const isMatch = this.otpCrypto.verifyOtpHash(
      user.email,
      otpValidation.sanitizedCode,
      pendingOtp.codeHash
    );

    if (!isMatch) {
      const updated = await this.recoveryRepository.incrementOtpAttempts(
        pendingOtp.verificationId,
        MAX_OTP_ATTEMPTS
      );
      const remaining = Math.max(0, MAX_OTP_ATTEMPTS - updated.attempts);

      if (remaining === 0) {
        return {
          status: "rate_limited",
          statusCode: 429,
          verified: false,
          attemptsRemaining: 0,
          message: "Maximum verification attempts exceeded. Please request a new code.",
        };
      }

      return {
        status: "invalid_otp",
        statusCode: 401,
        verified: false,
        attemptsRemaining: remaining,
        message: `Invalid verification code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
      };
    }

    const resetToken = this.otpCrypto.generateResetToken();
    const resetTokenHash = this.otpCrypto.hashResetToken(resetToken);
    const maxAgeSeconds = RESET_AUTHORIZATION_MINUTES * 60;
    const resetExpiresAt = new Date(Date.now() + maxAgeSeconds * 1000);

    const issued = await this.recoveryRepository.markOtpVerifiedAndIssueResetToken({
      verificationId: pendingOtp.verificationId,
      userId: user.userId,
      resetTokenHash,
      resetExpiresAt,
    });

    if (!issued) {
      return {
        status: "invalid_otp",
        statusCode: 401,
        verified: false,
        message: "This verification code has already been used or invalidated.",
      };
    }

    return {
      status: "verified",
      statusCode: 200,
      verified: true,
      message: "Email verification successful.",
      resetAuthorizationCookie: {
        token: resetToken,
        maxAgeSeconds,
      },
    };
  }
}
