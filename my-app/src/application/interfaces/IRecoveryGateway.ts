import {
  RequestOtpDto,
  ResendOtpRequestDto,
  ResendOtpResponseDto,
  ResetPasswordRequestDto,
  ResetPasswordResponseDto,
  VerifyOtpRequestDto,
  VerifyOtpResponseDto,
} from "@/application/dto/RecoveryDto";

/**
 * Port defining backend recovery endpoints for email OTP verification and password reset.
 */
export interface IRecoveryGateway {
  requestOtp(request: RequestOtpDto): Promise<ResendOtpResponseDto>;
  verifyOtp(request: VerifyOtpRequestDto): Promise<VerifyOtpResponseDto>;
  resendOtp(request: ResendOtpRequestDto): Promise<ResendOtpResponseDto>;
  resetPassword(request: ResetPasswordRequestDto): Promise<ResetPasswordResponseDto>;
}
