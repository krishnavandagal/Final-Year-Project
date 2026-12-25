export interface SessionTokenPayload {
  userId: string;
  authUid?: string;
  employeeId: string;
  roleName: string;
  rememberMe: boolean;
  jti: string;
}

export interface IssuedSessionToken {
  token: string;
  tokenHash: string;
  expiresAt: Date;
  maxAgeSeconds: number;
}

/**
 * Port for issuing, hashing, and verifying server-side session tokens.
 */
export interface ISessionManager {
  issueSessionToken(
    payload: Omit<SessionTokenPayload, "jti">,
    rememberMe: boolean
  ): Promise<IssuedSessionToken>;
  verifySessionToken(token: string): Promise<SessionTokenPayload | null>;
  hashToken(token: string): string;
}
