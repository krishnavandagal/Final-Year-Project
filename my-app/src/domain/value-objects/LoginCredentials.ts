import { LoginFieldErrors } from "@/domain/exceptions/ValidationError";
import { isValidEmailAddress } from "@/domain/value-objects/EmailMask";

export interface LoginCredentialsProps {
  identifier: string;
  password: string;
}

export interface LoginCredentialsValidation {
  isValid: boolean;
  sanitizedIdentifier: string;
  fieldErrors: LoginFieldErrors;
}

/**
 * Value object encapsulating core validation rules for MediEdge AI login input.
 */
export class LoginCredentials {
  public readonly identifier: string;
  public readonly password: string;

  private constructor(identifier: string, password: string) {
    this.identifier = identifier;
    this.password = password;
  }

  /**
   * Validates raw credential inputs without performing any external authentication.
   */
  public static validate(props: LoginCredentialsProps): LoginCredentialsValidation {
    const sanitizedIdentifier = props.identifier.trim();
    const fieldErrors: LoginFieldErrors = {};

    if (!sanitizedIdentifier) {
      fieldErrors.identifier =
        "Please enter your employee ID or email.";
    } else if (sanitizedIdentifier.includes("@")) {
      if (!isValidEmailAddress(sanitizedIdentifier)) {
        fieldErrors.identifier =
          "Please enter a valid email address.";
      }
    } else if (!/^[a-zA-Z0-9]+$/.test(sanitizedIdentifier)) {
      fieldErrors.identifier =
        "Please enter a valid employee ID.";
    }

    if (!props.password || props.password.trim().length === 0) {
      fieldErrors.password = "Please enter your password.";
    }

    return {
      isValid: Object.keys(fieldErrors).length === 0,
      sanitizedIdentifier,
      fieldErrors,
    };
  }

  public static create(props: LoginCredentialsProps): LoginCredentials | null {
    const result = LoginCredentials.validate(props);
    if (!result.isValid) {
      return null;
    }
    return new LoginCredentials(result.sanitizedIdentifier, props.password);
  }
}
