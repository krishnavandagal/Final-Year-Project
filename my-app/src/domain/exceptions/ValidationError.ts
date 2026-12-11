export type LoginFieldName = "identifier" | "password";

export type LoginFieldErrors = Partial<Record<LoginFieldName, string>>;

/**
 * Domain error raised when login input fails core validation rules.
 */
export class LoginValidationError extends Error {
  public readonly fieldErrors: LoginFieldErrors;

  constructor(message: string, fieldErrors: LoginFieldErrors) {
    super(message);
    this.name = "LoginValidationError";
    this.fieldErrors = fieldErrors;
  }
}
