/**
 * Cryptographic operations for OTP codes and password-reset authorization tokens.
 */
export interface IOtpCryptoService {
  generateSixDigitOtp(): string;
  hashOtp(email: string, otpCode: string): string;
  verifyOtpHash(email: string, otpCode: string, storedHash: string): boolean;
  generateResetToken(): string;
  hashResetToken(token: string): string;
}
