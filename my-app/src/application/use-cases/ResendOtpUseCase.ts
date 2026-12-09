import {
  ResendOtpRequestDto,
  ResendOtpResponseDto,
} from "@/application/dto/RecoveryDto";
import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";
import { isValidEmailAddress } from "@/domain/value-objects/EmailMask";

/**
 * Application use case for requesting or resending an email OTP with cooldown enforcement.
 */
export class ResendOtpUseCase {
  constructor(private readonly recoveryGateway?: IRecoveryGateway) {}

  public async execute(
    request: ResendOtpRequestDto,
    secondsRemaining: number
  ): Promise<ResendOtpResponseDto> {
    if (secondsRemaining > 0) {
      return {
        status: "rate_limited",
        sent: false,
        message: `Please wait ${secondsRemaining} seconds before requesting a new code.`,
      };
    }

    const trimmedEmail = request.email.trim();
    if (!isValidEmailAddress(trimmedEmail)) {
      return {
        status: "validation_error",
        sent: false,
        message: "Please enter a valid registered email address to request a code.",
      };
    }

    if (!this.recoveryGateway) {
      return {
        status: "backend_pending",
        sent: false,
        message:
          "Backend email delivery service is not connected yet. No verification email was sent.",
      };
    }

    return this.recoveryGateway.resendOtp({ email: trimmedEmail });
  }
}
