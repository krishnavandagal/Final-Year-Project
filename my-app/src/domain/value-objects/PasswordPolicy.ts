export interface PasswordRequirementCheck {
  id: "minLength" | "mixedCase" | "hasNumber" | "hasSpecial";
  label: string;
  met: boolean;
}

export interface PasswordResetValidation {
  isValid: boolean;
  requirements: PasswordRequirementCheck[];
  newPasswordError?: string;
  confirmPasswordError?: string;
}

const UPPERCASE_REGEX = /[A-Z]/;
const LOWERCASE_REGEX = /[a-z]/;
const NUMBER_REGEX = /\d/;
const SPECIAL_CHAR_REGEX = /[^A-Za-z0-9\s]/;

/**
 * Evaluates all MediEdge AI password strength requirements dynamically.
 */
export function evaluatePasswordRequirements(password: string): PasswordRequirementCheck[] {
  return [
    {
      id: "minLength",
      label: "At least 8 characters",
      met: password.length >= 8,
    },
    {
      id: "mixedCase",
      label: "One uppercase and one lowercase letter",
      met: UPPERCASE_REGEX.test(password) && LOWERCASE_REGEX.test(password),
    },
    {
      id: "hasNumber",
      label: "At least one number",
      met: NUMBER_REGEX.test(password),
    },
    {
      id: "hasSpecial",
      label: "At least one special character",
      met: SPECIAL_CHAR_REGEX.test(password),
    },
  ];
}

/**
 * Validates password complexity and confirmation matching without storing secrets.
 */
export function validatePasswordResetPolicy(
  newPassword: string,
  confirmPassword: string
): PasswordResetValidation {
  const requirements = evaluatePasswordRequirements(newPassword);
  const allRequirementsMet = requirements.every((req) => req.met);

  let newPasswordError: string | undefined;
  let confirmPasswordError: string | undefined;

  if (!newPassword) {
    newPasswordError = "Please enter a new password.";
  } else if (!allRequirementsMet) {
    newPasswordError = "Please satisfy all password requirements below.";
  }

  if (!confirmPassword) {
    confirmPasswordError = "Please confirm your new password.";
  } else if (newPassword !== confirmPassword) {
    confirmPasswordError = "Passwords do not match.";
  }

  return {
    isValid: !newPasswordError && !confirmPasswordError,
    requirements,
    newPasswordError,
    confirmPasswordError,
  };
}
