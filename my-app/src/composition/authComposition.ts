import { ValidateLoginCredentialsUseCase } from "@/application/use-cases/ValidateLoginCredentialsUseCase";
import { HttpAuthGateway } from "@/infrastructure/security/HttpAuthGateway";

/**
 * Client-safe composition root factory for authentication UI hooks.
 * Keeps database clients and session secrets strictly out of browser bundles.
 */
export function createAuthUseCases() {
  return {
    validateLoginCredentials: new ValidateLoginCredentialsUseCase(),
    authGateway: new HttpAuthGateway(),
  };
}
