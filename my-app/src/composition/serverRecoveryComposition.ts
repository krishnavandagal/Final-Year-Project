import { RequestPasswordResetOtpUseCase } from "@/application/use-cases/RequestPasswordResetOtpUseCase";
import { ServerResetPasswordUseCase } from "@/application/use-cases/ServerResetPasswordUseCase";
import { ServerVerifyOtpUseCase } from "@/application/use-cases/ServerVerifyOtpUseCase";
import { ValidateResetSessionUseCase } from "@/application/use-cases/ValidateResetSessionUseCase";
import { PostgresRecoveryRepository } from "@/infrastructure/repositories/PostgresRecoveryRepository";
import { PostgresUserRepository } from "@/infrastructure/repositories/PostgresUserRepository";
import { DevPlainTextPasswordHasher } from "@/infrastructure/security/DevPlainTextPasswordHasher";
import { NodeOtpCryptoService } from "@/infrastructure/security/NodeOtpCryptoService";
import {
  buildResetAuthCookieOptions,
  RESET_AUTH_COOKIE_NAME,
} from "@/infrastructure/security/recoveryCookie";
import { UnconfiguredEmailSender } from "@/infrastructure/security/UnconfiguredEmailSender";

/**
 * Server-only composition root wiring PostgreSQL recovery persistence,
 * OTP cryptography, email provider port, and Phase 1 password hasher.
 */
export function createServerRecoveryUseCases() {
  const userRepository = new PostgresUserRepository();
  const recoveryRepository = new PostgresRecoveryRepository();
  const otpCrypto = new NodeOtpCryptoService();
  const emailSender = new UnconfiguredEmailSender();
  const passwordHasher = new DevPlainTextPasswordHasher();

  return {
    requestPasswordResetOtpUseCase: new RequestPasswordResetOtpUseCase(
      userRepository,
      recoveryRepository,
      otpCrypto,
      emailSender
    ),
    serverVerifyOtpUseCase: new ServerVerifyOtpUseCase(
      userRepository,
      recoveryRepository,
      otpCrypto
    ),
    serverResetPasswordUseCase: new ServerResetPasswordUseCase(
      userRepository,
      recoveryRepository,
      otpCrypto,
      passwordHasher
    ),
    validateResetSessionUseCase: new ValidateResetSessionUseCase(
      userRepository,
      recoveryRepository,
      otpCrypto
    ),
    resetCookieName: RESET_AUTH_COOKIE_NAME,
    buildResetAuthCookieOptions,
  };
}
