import { LoginRequestDto, LoginResponseDto } from "@/application/dto/LoginRequestDto";

/**
 * Port defining the contract for future backend authentication integration.
 */
export interface IAuthGateway {
  signIn(request: LoginRequestDto): Promise<LoginResponseDto>;
  requestPasswordReset(identifier: string): Promise<void>;
}
