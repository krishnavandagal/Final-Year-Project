import { GetCurrentUserUseCase } from "@/application/use-cases/GetCurrentUserUseCase";
import { LoginUseCase } from "@/application/use-cases/LoginUseCase";
import { LogoutUseCase } from "@/application/use-cases/LogoutUseCase";
import { PostgresSessionRepository } from "@/infrastructure/repositories/PostgresSessionRepository";
import { StatelessSessionRepository } from "@/infrastructure/repositories/StatelessSessionRepository";
import { SupabaseUserRepository } from "@/infrastructure/repositories/SupabaseUserRepository";
import { JoseSessionManager } from "@/infrastructure/security/JoseSessionManager";
import { SupabaseAuthService } from "@/infrastructure/security/SupabaseAuthService";
import {
  AUTH_SESSION_COOKIE_NAME,
  buildSessionCookieOptions,
  isHttpsRequest,
} from "@/infrastructure/security/sessionCookie";

/**
 * Server-only composition root wiring Supabase Auth (`auth.users`),
 * Supabase JS user lookup (`public.users` via `auth_uid` — NO direct `pg` connection),
 * and signed HttpOnly JWT cookies.
 */
export function createServerAuthUseCases() {
  const userRepository = new SupabaseUserRepository();
  const persistSessionsInDb = process.env.AUTH_PERSIST_SESSIONS_IN_DB === "true";
  const sessionRepository = persistSessionsInDb
    ? new PostgresSessionRepository()
    : new StatelessSessionRepository();
  const supabaseAuthService = new SupabaseAuthService();
  const sessionManager = new JoseSessionManager();
  const requireEmailVerification =
    process.env.AUTH_REQUIRE_EMAIL_VERIFICATION !== "false";

  return {
    loginUseCase: new LoginUseCase(
      userRepository,
      sessionRepository,
      supabaseAuthService,
      sessionManager,
      { requireEmailVerification }
    ),
    getCurrentUserUseCase: new GetCurrentUserUseCase(
      userRepository,
      sessionRepository,
      sessionManager,
      {
        requireEmailVerification,
        requirePersistedSession: persistSessionsInDb,
      }
    ),
    logoutUseCase: new LogoutUseCase(sessionRepository, sessionManager),
    sessionCookieName: AUTH_SESSION_COOKIE_NAME,
    buildSessionCookieOptions,
    isHttpsRequest,
  };
}
