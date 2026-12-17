import { ResetPasswordResponseDto } from "@/application/dto/RecoveryDto";
import { IOtpCryptoService } from "@/application/interfaces/IOtpCryptoService";
import { IPasswordHasher } from "@/application/interfaces/IPasswordHasher";
import { IRecoveryRepository } from "@/domain/repositories/IRecoveryRepository";
import { IUserRepository } from "@/domain/repositories/IUserRepository";
import { validatePasswordResetPolicy } from "@/domain/value-objects/PasswordPolicy";

export interface ServerResetPasswordResult extends ResetPasswordResponseDto {
  statusCode: 200 | 400 | 401;
}

/**
 * Server-side application use case enforcing password strength, matching,
 * verified reset authorization, and atomic password + token invalidation.
 */
export class ServerResetPasswordUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly recoveryRepository: IRecoveryRepository,
    private readonly otpCrypto: IOtpCryptoService,
    private readonly passwordHasher: IPasswordHasher
  ) {}

  public async execute(params: {
    resetToken: string | undefined;
    newPassword: string;
    confirmPassword: string;
  }): Promise<ServerResetPasswordResult> {
    const policy = validatePasswordResetPolicy(params.newPassword, params.confirmPassword);
    if (!policy.isValid) {
      return {
        success: false,
        status: "validation_error",
        statusCode: 400,
        updated: false,
        message: "Please fix the password errors below.",
        newPasswordError: policy.newPasswordError,
        confirmPasswordError: policy.confirmPasswordError,
      };
    }

    const rawToken = params.resetToken?.trim();
    if (!rawToken) {
      return {
        success: false,
        status: "unauthorized",
        statusCode: 401,
        updated: false,
        message:
          "Password reset authorization is missing or expired. Please verify your email first.",
      };
    }

    const tokenHash = this.otpCrypto.hashResetToken(rawToken);
    const activeToken = await this.recoveryRepository.findActiveResetTokenByHash(tokenHash);

    if (!activeToken) {
      return {
        success: false,
        status: "unauthorized",
        statusCode: 401,
        updated: false,
        message:
          "Password reset authorization is invalid, expired, or already used. Please verify your email again.",
      };
    }

    const user = await this.userRepository.findById(activeToken.userId);
    if (!user || !user.isActive) {
      return {
        success: false,
        status: "unauthorized",
        statusCode: 401,
        updated: false,
        message: "Account is not eligible for password reset.",
      };
    }

    const formattedPassword = await this.passwordHasher.hash(params.newPassword);
    const updated = await this.recoveryRepository.completePasswordReset({
      resetId: activeToken.resetId,
      userId: user.userId,
      newPasswordHash: formattedPassword,
    });

    if (!updated) {
      return {
        success: false,
        status: "unauthorized",
        statusCode: 401,
        updated: false,
        message:
          "Password reset authorization could not be redeemed. Please verify your email again.",
      };
    }

    return {
      success: true,
      status: "updated",
      statusCode: 200,
      updated: true,
      message: "Password updated successfully.",
    };
  }
}
