import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";
import { ResendOtpUseCase } from "@/application/use-cases/ResendOtpUseCase";
import { ResetPasswordUseCase } from "@/application/use-cases/ResetPasswordUseCase";
import { VerifyOtpUseCase } from "@/application/use-cases/VerifyOtpUseCase";

/**
 * Composition root factory for recovery use cases.
 * Future Infrastructure adapters implementing IRecoveryGateway can be injected here.
 */
export function createRecoveryUseCases(gateway?: IRecoveryGateway) {
  return {
    verifyOtp: new VerifyOtpUseCase(gateway),
    resendOtp: new ResendOtpUseCase(gateway),
    resetPassword: new ResetPasswordUseCase(gateway),
  };
}
