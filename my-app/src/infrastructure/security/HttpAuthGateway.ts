import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { LoginRequestDto, LoginResponseDto } from "@/application/dto/LoginRequestDto";
import { IAuthGateway } from "@/application/interfaces/IAuthGateway";

/**
 * Browser-safe HTTP adapter communicating with Next.js auth API route handlers.
 * Relies on server-managed HttpOnly cookies and never stores tokens in localStorage.
 */
export class HttpAuthGateway implements IAuthGateway {
  public async signIn(request: LoginRequestDto): Promise<LoginResponseDto> {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(request),
    });

    const data = (await response.json().catch(() => null)) as LoginResponseDto | null;

    if (!data) {
      return {
        authenticated: false,
        statusCode: response.status,
        message: "Unable to process sign-in response. Please try again.",
      };
    }

    return {
      authenticated: Boolean(data.authenticated) && response.ok,
      statusCode: response.status,
      message: data.message,
      user: data.user,
      fieldErrors: data.fieldErrors,
    };
  }

  public async getCurrentUser(): Promise<AuthenticatedUserProfile | null> {
    const response = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json().catch(() => null)) as {
      authenticated?: boolean;
      user?: AuthenticatedUserProfile;
    } | null;

    return data?.authenticated && data.user ? data.user : null;
  }

  public async signOut(): Promise<void> {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
  }

  public async requestPasswordReset(): Promise<void> {
    // Password reset OTP dispatch will be implemented with email recovery endpoints.
  }
}
