import {
  RequestOtpDto,
  ResendOtpRequestDto,
  ResendOtpResponseDto,
  ResetPasswordRequestDto,
  ResetPasswordResponseDto,
  VerifyOtpRequestDto,
  VerifyOtpResponseDto,
} from "@/application/dto/RecoveryDto";
import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";

/**
 * Browser-safe HTTP adapter communicating with Next.js recovery API route handlers.
 * Uses HttpOnly cookies for reset authorization and never stores OTPs in web storage.
 */
export class HttpRecoveryGateway implements IRecoveryGateway {
  public async requestOtp(request: RequestOtpDto): Promise<ResendOtpResponseDto> {
    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(request),
    });

    const data = (await response.json().catch(() => null)) as ResendOtpResponseDto | null;
    if (!data) {
      return {
        status: "error",
        statusCode: response.status,
        sent: false,
        message: "Unable to request verification code. Please try again.",
      };
    }

    return {
      ...data,
      statusCode: response.status,
      sent: Boolean(data.sent) && response.ok,
    };
  }

  public async verifyOtp(request: VerifyOtpRequestDto): Promise<VerifyOtpResponseDto> {
    const response = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(request),
    });

    const data = (await response.json().catch(() => null)) as VerifyOtpResponseDto | null;
    if (!data) {
      return {
        status: "error",
        statusCode: response.status,
        verified: false,
        message: "Unable to verify code. Please try again.",
      };
    }

    return {
      ...data,
      statusCode: response.status,
      verified: Boolean(data.verified) && response.ok,
    };
  }

  public async resendOtp(request: ResendOtpRequestDto): Promise<ResendOtpResponseDto> {
    const response = await fetch("/api/auth/resend-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(request),
    });

    const data = (await response.json().catch(() => null)) as ResendOtpResponseDto | null;
    if (!data) {
      return {
        status: "error",
        statusCode: response.status,
        sent: false,
        message: "Unable to resend verification code. Please try again.",
      };
    }

    return {
      ...data,
      statusCode: response.status,
      sent: Boolean(data.sent) && response.ok,
    };
  }

  public async resetPassword(
    request: ResetPasswordRequestDto
  ): Promise<ResetPasswordResponseDto> {
    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        newPassword: request.newPassword,
        confirmPassword: request.confirmPassword,
      }),
    });

    const data = (await response.json().catch(() => null)) as ResetPasswordResponseDto | null;
    if (!data) {
      return {
        status: "error",
        statusCode: response.status,
        updated: false,
        message: "Unable to reset password. Please try again.",
      };
    }

    return {
      ...data,
      statusCode: response.status,
      updated: Boolean(data.updated) && response.ok,
    };
  }
}
