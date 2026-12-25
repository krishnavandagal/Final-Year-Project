import { createHash, randomUUID } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import {
  IssuedSessionToken,
  ISessionManager,
  SessionTokenPayload,
} from "@/application/interfaces/ISessionManager";

const STANDARD_SESSION_SECONDS = 60 * 60 * 8; // 8 hours
const REMEMBER_ME_SESSION_SECONDS = 60 * 60 * 24 * 30; // 30 days
const DEV_FALLBACK_SECRET = "mediedge-local-dev-session-secret-change-in-env";

function getSigningKey(): Uint8Array {
  const configuredSecret =
    process.env.AUTH_SESSION_SECRET ?? process.env.SESSION_SECRET;

  if (!configuredSecret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "AUTH_SESSION_SECRET environment variable must be set in production."
      );
    }
    return new TextEncoder().encode(DEV_FALLBACK_SECRET);
  }

  return new TextEncoder().encode(configuredSecret);
}

/**
 * Signs and verifies HttpOnly session JWTs using `jose` and hashes tokens for optional DB persistence.
 */
export class JoseSessionManager implements ISessionManager {
  public async issueSessionToken(
    payload: Omit<SessionTokenPayload, "jti">,
    rememberMe: boolean
  ): Promise<IssuedSessionToken> {
    const maxAgeSeconds = rememberMe
      ? REMEMBER_ME_SESSION_SECONDS
      : STANDARD_SESSION_SECONDS;
    const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000);
    const jti = randomUUID();

    const claims: Record<string, unknown> = {
      employeeId: payload.employeeId,
      roleName: payload.roleName,
      rememberMe: payload.rememberMe,
    };
    if (payload.authUid) {
      claims.authUid = payload.authUid;
    }

    const token = await new SignJWT(claims)
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(payload.userId)
      .setJti(jti)
      .setIssuedAt()
      .setExpirationTime(expiresAt)
      .sign(getSigningKey());

    return {
      token,
      tokenHash: this.hashToken(token),
      expiresAt,
      maxAgeSeconds,
    };
  }

  public async verifySessionToken(
    token: string
  ): Promise<SessionTokenPayload | null> {
    try {
      const { payload } = await jwtVerify(token, getSigningKey(), {
        algorithms: ["HS256"],
      });

      if (
        typeof payload.sub !== "string" ||
        typeof payload.jti !== "string" ||
        typeof payload.employeeId !== "string" ||
        typeof payload.roleName !== "string"
      ) {
        return null;
      }

      return {
        userId: payload.sub,
        authUid:
          typeof payload.authUid === "string" ? payload.authUid : undefined,
        employeeId: payload.employeeId,
        roleName: payload.roleName,
        rememberMe: Boolean(payload.rememberMe),
        jti: payload.jti,
      };
    } catch {
      return null;
    }
  }

  public hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
