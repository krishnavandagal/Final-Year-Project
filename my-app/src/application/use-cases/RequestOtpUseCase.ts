import {
  RequestOtpDto,
  ResendOtpResponseDto,
} from "@/application/dto/RecoveryDto";
import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";
import { isValidEmailAddress } from "@/domain/value-objects/EmailMask";

/**
 * Client-side application use case for requesting an initial forgot-password OTP.
 */
export class RequestOtpUseCase {
  constructor(private readonly recoveryGateway?: IRecoveryGateway) {}

  public async execute(request: RequestOtpDto): Promise<ResendOtpResponseDto> {
    const trimmedEmail = request.email.trim();
    if (!isValidEmailAddress(trimmedEmail)) {
      return {
        status: "validation_error",
        sent: false,
        message: "Please enter a valid registered email address.",
      };
    }

    if (!this.recoveryGateway) {
      return {
        status: "backend_pending",
        sent: false,
        message: "Backend recovery gateway is not configured.",
      };
    }

    return this.recoveryGateway.requestOtp({ email: trimmedEmail });
  }
}
