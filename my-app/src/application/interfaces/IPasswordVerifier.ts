/**
 * Dedicated password verification contract.
 * Phase 1 uses a development-only plain-text adapter; Phase 2 replaces it with bcrypt.
 */
export interface IPasswordVerifier {
  verify(plainTextPassword: string, storedPasswordHash: string): Promise<boolean>;
}
