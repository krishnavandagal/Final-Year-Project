import { AuthenticatedUserProfile, toSafeUserProfile } from "@/domain/entities/AuthUser";
import { LoginFieldErrors } from "@/domain/exceptions/ValidationError";
import { ISessionRepository } from "@/domain/repositories/ISessionRepository";
import { IUserRepository } from "@/domain/repositories/IUserRepository";
import { LoginCredentials } from "@/domain/value-objects/LoginCredentials";
import { LoginRequestDto } from "@/application/dto/LoginRequestDto";
import { ISessionManager } from "@/application/interfaces/ISessionManager";
import { ISupabaseAuthService } from "@/application/interfaces/ISupabaseAuthService";

export interface LoginUseCaseResult {
  success: boolean;
  statusCode: 200 | 400 | 401 | 403;
  message: string;
  user?: AuthenticatedUserProfile;
  fieldErrors?: LoginFieldErrors;
  sessionCookie?: {
    token: string;
    maxAgeSeconds: number;
    expiresAt: Date;
  };
}

export interface LoginUseCaseOptions {
  requireEmailVerification: boolean;
}

/**
 * Application use case authenticating users against Supabase Auth (`auth.users`),
 * resolving the linked internal `public.users` profile via `auth_uid`, synchronizing
 * email verification status, and issuing the application HttpOnly session cookie.
 */
export class LoginUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly sessionRepository: ISessionRepository,
    private readonly supabaseAuthService: ISupabaseAuthService,
    private readonly sessionManager: ISessionManager,
    private readonly options: LoginUseCaseOptions = { requireEmailVerification: true }
  ) {}

  public async execute(request: LoginRequestDto): Promise<LoginUseCaseResult> {
    const validation = LoginCredentials.validate({
      identifier: request.identifier,
      password: request.password,
    });

    if (!validation.isValid) {
      return {
        success: false,
        statusCode: 400,
        message: "Please provide valid login credentials.",
        fieldErrors: validation.fieldErrors,
      };
    }

    const sanitizedIdentifier = validation.sanitizedIdentifier;
    let email = sanitizedIdentifier.toLowerCase();

    if (!sanitizedIdentifier.includes("@")) {
      const staffRecord = await this.userRepository.findByEmployeeId(
        sanitizedIdentifier
      );
      if (!staffRecord) {
        return {
          success: false,
          statusCode: 401,
          message: "Invalid employee ID/email or password.",
        };
      }
      email = staffRecord.email.toLowerCase();
    }

    const authResult = await this.supabaseAuthService.signInWithPassword(
      email,
      request.password
    );

    if (!authResult.authenticated || !authResult.user) {
      return {
        success: false,
        statusCode: 401,
        message: authResult.errorMessage || "Invalid email or password.",
      };
    }

    const authUser = authResult.user;
    const accessToken = authResult.session?.accessToken;

    const userRecord = await this.userRepository.findByAuthUid(
      authUser.id,
      accessToken
    );
    if (!userRecord || !userRecord.authUid || userRecord.authUid !== authUser.id) {
      return {
        success: false,
        statusCode: 403,
        message:
          "Your account is not linked to a hospital staff profile. Please contact your administrator.",
      };
    }

    // Keep public.users.email_verified synchronized with Supabase Auth's authoritative status.
    if (userRecord.emailVerified !== authUser.emailConfirmed) {
      await this.userRepository.syncEmailVerifiedByAuthUid(
        authUser.id,
        authUser.emailConfirmed,
        accessToken
      );
      userRecord.emailVerified = authUser.emailConfirmed;
    }

    if (!userRecord.isActive) {
      return {
        success: false,
        statusCode: 403,
        message: "Your account is currently inactive. Please contact your administrator.",
      };
    }

    if (this.options.requireEmailVerification && !authUser.emailConfirmed) {
      return {
        success: false,
        statusCode: 403,
        message: "Please verify your email address before signing in.",
      };
    }

    const rememberMe = Boolean(request.rememberMe);
    const issued = await this.sessionManager.issueSessionToken(
      {
        userId: userRecord.userId,
        authUid: userRecord.authUid,
        employeeId: userRecord.employeeId,
        roleName: userRecord.roleName,
        rememberMe,
      },
      rememberMe
    );

    await this.sessionRepository.createSession({
      userId: userRecord.userId,
      tokenHash: issued.tokenHash,
      rememberMe,
      expiresAt: issued.expiresAt,
    });

    return {
      success: true,
      statusCode: 200,
      message: "Signed in successfully.",
      user: toSafeUserProfile(userRecord),
      sessionCookie: {
        token: issued.token,
        maxAgeSeconds: issued.maxAgeSeconds,
        expiresAt: issued.expiresAt,
      },
    };
  }
}
