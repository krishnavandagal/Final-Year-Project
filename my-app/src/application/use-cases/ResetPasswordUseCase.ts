import {
  ResetPasswordRequestDto,
  ResetPasswordResponseDto,
} from "@/application/dto/RecoveryDto";
import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";
import { validatePasswordResetPolicy } from "@/domain/value-objects/PasswordPolicy";

/**
 * Application use case enforcing password strength, matching, and verified recovery session checks.
 */
export class ResetPasswordUseCase {
  constructor(private readonly recoveryGateway?: IRecoveryGateway) {}

  public async execute(request: ResetPasswordRequestDto): Promise<ResetPasswordResponseDto> {
    const policy = validatePasswordResetPolicy(
      request.newPassword,
      request.confirmPassword
    );

    if (!policy.isValid) {
      return {
        status: "validation_error",
        updated: false,
        message: "Please fix the password errors below.",
        newPasswordError: policy.newPasswordError,
        confirmPasswordError: policy.confirmPasswordError,
      };
    }

    if (!request.hasVerifiedSession && !request.recoveryToken?.trim()) {
      return {
        status: "unauthorized",
        updated: false,
        message:
          "A verified email recovery session is required. Please complete email verification first.",
      };
    }

    if (!this.recoveryGateway) {
      return {
        status: "backend_pending",
        updated: false,
        message:
          "Password requirements validated. Backend password update integration is pending.",
      };
    }

    return this.recoveryGateway.resetPassword(request);
  }
}
