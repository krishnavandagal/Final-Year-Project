import { LoginFieldErrors } from "@/domain/exceptions/ValidationError";

/**
 * Request payload passed from Presentation to Application when submitting login.
 */
export interface LoginRequestDto {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

/**
 * Validation response returned by the login validation use case.
 */
export interface LoginValidationResultDto {
  isValid: boolean;
  sanitizedRequest?: LoginRequestDto;
  fieldErrors: LoginFieldErrors;
}

/**
 * Future authentication gateway response contract for backend integration.
 */
export interface LoginResponseDto {
  authenticated: boolean;
  message: string;
}
