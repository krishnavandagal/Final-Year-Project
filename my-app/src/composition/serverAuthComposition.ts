import { GetCurrentUserUseCase } from "@/application/use-cases/GetCurrentUserUseCase";
import { LoginUseCase } from "@/application/use-cases/LoginUseCase";
import { LogoutUseCase } from "@/application/use-cases/LogoutUseCase";
import { PostgresSessionRepository } from "@/infrastructure/repositories/PostgresSessionRepository";
import { PostgresUserRepository } from "@/infrastructure/repositories/PostgresUserRepository";
import { DevPlainTextPasswordVerifier } from "@/infrastructure/security/DevPlainTextPasswordVerifier";
import { JoseSessionManager } from "@/infrastructure/security/JoseSessionManager";
import {
  AUTH_SESSION_COOKIE_NAME,
  buildSessionCookieOptions,
  isHttpsRequest,
} from "@/infrastructure/security/sessionCookie";

/**
 * Server-only composition root wiring PostgreSQL repositories, session management,
 * and the temporary Phase 1 development password verifier.
 *
 * Phase 2 migration: swap `DevPlainTextPasswordVerifier` with `BcryptPasswordVerifier`.
 */
export function createServerAuthUseCases() {
  const userRepository = new PostgresUserRepository();
  const sessionRepository = new PostgresSessionRepository();
  const passwordVerifier = new DevPlainTextPasswordVerifier();
  const sessionManager = new JoseSessionManager();
  const requireEmailVerification =
    process.env.AUTH_REQUIRE_EMAIL_VERIFICATION !== "false";

  return {
    loginUseCase: new LoginUseCase(
      userRepository,
      sessionRepository,
      passwordVerifier,
      sessionManager,
      { requireEmailVerification }
    ),
    getCurrentUserUseCase: new GetCurrentUserUseCase(
      userRepository,
      sessionRepository,
      sessionManager,
      { requireEmailVerification }
    ),
    logoutUseCase: new LogoutUseCase(sessionRepository, sessionManager),
    sessionCookieName: AUTH_SESSION_COOKIE_NAME,
    buildSessionCookieOptions,
    isHttpsRequest,
  };
}
