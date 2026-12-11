export type RecoveryActionStatus =
  | "verified"
  | "sent"
  | "updated"
  | "invalid_otp"
  | "expired_otp"
  | "rate_limited"
  | "unauthorized"
  | "validation_error"
  | "backend_pending"
  | "error";

export interface RequestOtpDto {
  email: string;
}

export interface VerifyOtpRequestDto {
  email: string;
  code: string;
}

export interface VerifyOtpResponseDto {
  status: RecoveryActionStatus;
  verified: boolean;
  recoveryToken?: string;
  message: string;
}

export interface ResendOtpRequestDto {
  email: string;
}

export interface ResendOtpResponseDto {
  status: RecoveryActionStatus;
  sent: boolean;
  cooldownSeconds?: number;
  message: string;
}

export interface ResetPasswordRequestDto {
  recoveryToken: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResponseDto {
  status: RecoveryActionStatus;
  updated: boolean;
  message: string;
  newPasswordError?: string;
  confirmPasswordError?: string;
}
