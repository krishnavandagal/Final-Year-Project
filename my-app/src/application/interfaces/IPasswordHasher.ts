/**
 * Dedicated password formatting/hashing port for password updates.
 * Phase 1 uses a development-only plain-text adapter; Phase 2 swaps in bcrypt.
 */
export interface IPasswordHasher {
  hash(plainTextPassword: string): Promise<string>;
}
