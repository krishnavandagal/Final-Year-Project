import { timingSafeEqual } from "node:crypto";
import { IPasswordVerifier } from "@/application/interfaces/IPasswordVerifier";

/**
 * TEMPORARY DEVELOPMENT-ONLY PASSWORD VERIFIER (PHASE 1).
 *
 * Intentionally compares plain-text passwords against dummy development values
 * stored in `users.password_hash` for local development testing only.
 *
 * Phase 2 migration: replace this adapter in `serverAuthComposition.ts` with a
 * bcrypt implementation of `IPasswordVerifier` (no plain-text fallback).
 */
export class DevPlainTextPasswordVerifier implements IPasswordVerifier {
  public async verify(plainTextPassword: string, storedPasswordHash: string): Promise<boolean> {
    const isLocalDevAllowed =
      process.env.NODE_ENV !== "production" ||
      process.env.ALLOW_LOCAL_DEV_PLAINTEXT_AUTH === "true";

    if (!isLocalDevAllowed) {
      throw new Error(
        "DevPlainTextPasswordVerifier is strictly forbidden in production. Enable bcrypt in Phase 2."
      );
    }

    if (!plainTextPassword || !storedPasswordHash) {
      return false;
    }

    const inputBuffer = Buffer.from(plainTextPassword, "utf8");
    const storedBuffer = Buffer.from(storedPasswordHash, "utf8");

    if (inputBuffer.length !== storedBuffer.length) {
      return false;
    }

    return timingSafeEqual(inputBuffer, storedBuffer);
  }
}
