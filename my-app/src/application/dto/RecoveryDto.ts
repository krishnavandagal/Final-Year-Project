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
  statusCode?: number;
  verified: boolean;
  recoveryToken?: string;
  attemptsRemaining?: number;
  message: string;
}

export interface ResendOtpRequestDto {
  email: string;
}

export interface ResendOtpResponseDto {
  success?: boolean;
  status: RecoveryActionStatus;
  statusCode?: number;
  sent: boolean;
  cooldownSeconds?: number;
  expiresInMinutes?: number;
  emailDelivered?: boolean;
  devOtp?: string;
  message: string;
}

export interface ResetPasswordRequestDto {
  recoveryToken?: string;
  hasVerifiedSession?: boolean;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResponseDto {
  success?: boolean;
  status: RecoveryActionStatus;
  statusCode?: number;
  updated: boolean;
  message: string;
  newPasswordError?: string;
  confirmPasswordError?: string;
}
