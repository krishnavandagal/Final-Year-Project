import { IPasswordHasher } from "@/application/interfaces/IPasswordHasher";

/**
 * TEMPORARY DEVELOPMENT-ONLY PASSWORD HASHER (PHASE 1).
 *
 * Keeps password storage compatible with `DevPlainTextPasswordVerifier` for local
 * dummy-account testing only.
 *
 * Phase 2 migration: replace this adapter in `serverRecoveryComposition.ts` with
 * a bcrypt implementation (`bcrypt.hash(plainTextPassword, 12)`).
 */
export class DevPlainTextPasswordHasher implements IPasswordHasher {
  public async hash(plainTextPassword: string): Promise<string> {
    const isLocalDevAllowed =
      process.env.NODE_ENV !== "production" ||
      process.env.ALLOW_LOCAL_DEV_PLAINTEXT_AUTH === "true";

    if (!isLocalDevAllowed) {
      throw new Error(
        "DevPlainTextPasswordHasher is strictly forbidden in production. Enable bcrypt in Phase 2."
      );
    }

    return plainTextPassword;
  }
}
