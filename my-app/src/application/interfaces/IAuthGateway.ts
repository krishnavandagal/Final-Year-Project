import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { LoginRequestDto, LoginResponseDto } from "@/application/dto/LoginRequestDto";

/**
 * Port defining the contract for backend authentication integration.
 */
export interface IAuthGateway {
  signIn(request: LoginRequestDto): Promise<LoginResponseDto>;
  getCurrentUser(): Promise<AuthenticatedUserProfile | null>;
  signOut(): Promise<void>;
  requestPasswordReset(identifier: string): Promise<void>;
}
