import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";
import { RequestOtpUseCase } from "@/application/use-cases/RequestOtpUseCase";
import { ResendOtpUseCase } from "@/application/use-cases/ResendOtpUseCase";
import { ResetPasswordUseCase } from "@/application/use-cases/ResetPasswordUseCase";
import { VerifyOtpUseCase } from "@/application/use-cases/VerifyOtpUseCase";
import { HttpRecoveryGateway } from "@/infrastructure/security/HttpRecoveryGateway";

/**
 * Client-safe composition root factory for password recovery UI hooks.
 */
export function createRecoveryUseCases(gateway?: IRecoveryGateway) {
  const resolvedGateway = gateway ?? new HttpRecoveryGateway();

  return {
    requestOtp: new RequestOtpUseCase(resolvedGateway),
    verifyOtp: new VerifyOtpUseCase(resolvedGateway),
    resendOtp: new ResendOtpUseCase(resolvedGateway),
    resetPassword: new ResetPasswordUseCase(resolvedGateway),
  };
}
