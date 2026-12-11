import {
  VerifyOtpRequestDto,
  VerifyOtpResponseDto,
} from "@/application/dto/RecoveryDto";
import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";
import { isValidEmailAddress } from "@/domain/value-objects/EmailMask";
import { OtpCode } from "@/domain/value-objects/OtpCode";

/**
 * Application use case for validating and submitting a 6-digit email verification code.
 */
export class VerifyOtpUseCase {
  constructor(private readonly recoveryGateway?: IRecoveryGateway) {}

  public async execute(request: VerifyOtpRequestDto): Promise<VerifyOtpResponseDto> {
    const trimmedEmail = request.email.trim();
    if (!isValidEmailAddress(trimmedEmail)) {
      return {
        status: "validation_error",
        verified: false,
        message: "Please provide a valid registered email address before verifying.",
      };
    }

    const otpValidation = OtpCode.validate(request.code);
    if (!otpValidation.isValid) {
      return {
        status: "validation_error",
        verified: false,
        message: otpValidation.error ?? "Invalid verification code.",
      };
    }

    if (!this.recoveryGateway) {
      return {
        status: "backend_pending",
        verified: false,
        message:
          "OTP format validated. Server-side OTP verification is pending backend authentication integration.",
      };
    }

    return this.recoveryGateway.verifyOtp({
      email: trimmedEmail,
      code: otpValidation.sanitizedCode,
    });
  }
}
