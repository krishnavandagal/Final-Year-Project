import { ResendOtpResponseDto } from "@/application/dto/RecoveryDto";
import { IEmailSender } from "@/application/interfaces/IEmailSender";
import { IOtpCryptoService } from "@/application/interfaces/IOtpCryptoService";
import { IRecoveryRepository } from "@/domain/repositories/IRecoveryRepository";
import { IUserRepository } from "@/domain/repositories/IUserRepository";
import { isValidEmailAddress } from "@/domain/value-objects/EmailMask";

export const OTP_EXPIRY_MINUTES = 5;
export const OTP_COOLDOWN_SECONDS = 45;
export const OTP_RATE_LIMIT_WINDOW_MINUTES = 15;
export const OTP_MAX_REQUESTS_PER_WINDOW = 5;

/**
 * Server-side application use case for generating, hashing, and persisting a 6-digit OTP
 * with resend cooldown and window rate limiting.
 */
export class RequestPasswordResetOtpUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly recoveryRepository: IRecoveryRepository,
    private readonly otpCrypto: IOtpCryptoService,
    private readonly emailSender: IEmailSender
  ) {}

  public async execute(rawEmail: string): Promise<ResendOtpResponseDto> {
    const email = rawEmail.trim().toLowerCase();

    if (!isValidEmailAddress(email)) {
      return {
        success: false,
        status: "validation_error",
        statusCode: 400,
        sent: false,
        message: "Please enter a valid registered email address.",
      };
    }

    const isDevOtpEnabled =
      process.env.NODE_ENV === "development" &&
      process.env.ENABLE_DEV_OTP === "true";

    const user = await this.userRepository.findByEmail(email);

    if (!user || !user.isActive) {
      return {
        success: true,
        status: "sent",
        statusCode: 200,
        sent: true,
        cooldownSeconds: OTP_COOLDOWN_SECONDS,
        expiresInMinutes: OTP_EXPIRY_MINUTES,
        emailDelivered: false,
        message: isDevOtpEnabled
          ? "If an eligible account matches that email, a code has been prepared."
          : "If an eligible account matches that email and email delivery is configured, a verification code will be processed.",
      };
    }

    const latestPending = await this.recoveryRepository.findLatestPendingOtpByUserId(
      user.userId
    );
    if (latestPending?.resendAvailableAt) {
      const remainingMs = latestPending.resendAvailableAt.getTime() - Date.now();
      if (remainingMs > 0) {
        const remainingSeconds = Math.ceil(remainingMs / 1000);
        return {
          success: false,
          status: "rate_limited",
          statusCode: 429,
          sent: false,
          cooldownSeconds: remainingSeconds,
          message: `Please wait ${remainingSeconds} seconds before requesting a new code.`,
        };
      }
    }

    const recentCount = await this.recoveryRepository.countRecentOtpRequests(
      user.userId,
      OTP_RATE_LIMIT_WINDOW_MINUTES
    );
    if (recentCount >= OTP_MAX_REQUESTS_PER_WINDOW) {
      return {
        success: false,
        status: "rate_limited",
        statusCode: 429,
        sent: false,
        cooldownSeconds: OTP_COOLDOWN_SECONDS,
        message: "Too many verification code requests. Please try again later.",
      };
    }

    const rawOtp = this.otpCrypto.generateSixDigitOtp();
    const codeHash = this.otpCrypto.hashOtp(user.email, rawOtp);
    const now = Date.now();
    const expiresAt = new Date(now + OTP_EXPIRY_MINUTES * 60 * 1000);
    const resendAvailableAt = new Date(now + OTP_COOLDOWN_SECONDS * 1000);

    await this.recoveryRepository.createOtpAndInvalidatePrevious({
      userId: user.userId,
      codeHash,
      expiresAt,
      resendAvailableAt,
    });

    const emailResult = await this.emailSender.sendPasswordResetOtp({
      toEmail: user.email,
      recipientName: user.fullName,
      otpCode: rawOtp,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
    });

    if (isDevOtpEnabled) {
      return {
        success: true,
        status: "sent",
        statusCode: 200,
        sent: true,
        cooldownSeconds: OTP_COOLDOWN_SECONDS,
        expiresInMinutes: OTP_EXPIRY_MINUTES,
        emailDelivered: emailResult.delivered,
        devOtp: rawOtp,
        message: "OTP generated successfully.",
      };
    }

    return {
      success: true,
      status: "sent",
      statusCode: 200,
      sent: true,
      cooldownSeconds: OTP_COOLDOWN_SECONDS,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
      emailDelivered: emailResult.delivered,
      message: emailResult.delivered
        ? "If an eligible account matches that email, a verification code has been sent."
        : "If an eligible account matches that email, a verification code has been prepared. Email delivery is not yet configured.",
    };
  }
}
