export const OTP_LENGTH = 6;

export interface OtpValidationResult {
  isValid: boolean;
  sanitizedCode: string;
  error?: string;
}

/**
 * Pure domain validation for 6-digit numeric email verification codes.
 */
export class OtpCode {
  public static sanitizeDigits(input: string): string {
    return input.replace(/\D/g, "").slice(0, OTP_LENGTH);
  }

  public static validate(rawCode: string): OtpValidationResult {
    const sanitizedCode = OtpCode.sanitizeDigits(rawCode);

    if (sanitizedCode.length === 0) {
      return {
        isValid: false,
        sanitizedCode,
        error: "Please enter the 6-digit verification code.",
      };
    }

    if (sanitizedCode.length < OTP_LENGTH) {
      return {
        isValid: false,
        sanitizedCode,
        error: `Please enter all ${OTP_LENGTH} digits of your verification code.`,
      };
    }

    return {
      isValid: true,
      sanitizedCode,
    };
  }
}
