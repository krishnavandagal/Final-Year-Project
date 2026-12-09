import { ValidateLoginCredentialsUseCase } from "@/application/use-cases/ValidateLoginCredentialsUseCase";

/**
 * Composition root factory for authentication-related use cases.
 * Future infrastructure gateways (e.g., Prisma/API auth) can be wired here.
 */
export function createAuthUseCases() {
  return {
    validateLoginCredentials: new ValidateLoginCredentialsUseCase(),
  };
}
