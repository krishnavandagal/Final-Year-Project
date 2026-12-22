import { AuthenticatedUserProfile, toSafeUserProfile } from "@/domain/entities/AuthUser";
import { LoginFieldErrors } from "@/domain/exceptions/ValidationError";
import { ISessionRepository } from "@/domain/repositories/ISessionRepository";
import { IUserRepository } from "@/domain/repositories/IUserRepository";
import { LoginCredentials } from "@/domain/value-objects/LoginCredentials";
import { resolveDashboardRole } from "@/domain/value-objects/DashboardRole";
import { LoginRequestDto } from "@/application/dto/LoginRequestDto";
import { IPasswordVerifier } from "@/application/interfaces/IPasswordVerifier";
import { ISessionManager } from "@/application/interfaces/ISessionManager";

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
 * Application use case orchestrating credential validation, account status checks,
 * isolated password verification, and server-side session creation.
 */
export class LoginUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly sessionRepository: ISessionRepository,
    private readonly passwordVerifier: IPasswordVerifier,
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
    const isEmailIdentifier = sanitizedIdentifier.includes("@");

    const userRecord = isEmailIdentifier
      ? await this.userRepository.findByEmail(sanitizedIdentifier.toLowerCase())
      : await this.userRepository.findByEmployeeId(sanitizedIdentifier);

    if (!userRecord) {
      return {
        success: false,
        statusCode: 401,
        message: "Invalid employee ID/email or password.",
      };
    }

    const passwordMatches = await this.passwordVerifier.verify(
      request.password,
      userRecord.passwordHash
    );

    if (!passwordMatches) {
      return {
        success: false,
        statusCode: 401,
        message: "Invalid employee ID/email or password.",
      };
    }

    if (!userRecord.isActive) {
      return {
        success: false,
        statusCode: 403,
        message: "Your account is currently inactive. Please contact your administrator.",
      };
    }

    if (this.options.requireEmailVerification && !userRecord.emailVerified) {
      return {
        success: false,
        statusCode: 403,
        message: "Please verify your email address before signing in.",
      };
    }

    if (!resolveDashboardRole(userRecord)) {
      return {
        success: false,
        statusCode: 403,
        message: "Your assigned role is not authorized to access MediEdge AI.",
      };
    }

    const rememberMe = Boolean(request.rememberMe);
    const issued = await this.sessionManager.issueSessionToken(
      {
        userId: userRecord.userId,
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
