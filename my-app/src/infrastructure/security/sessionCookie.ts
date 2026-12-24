export const AUTH_SESSION_COOKIE_NAME = "mediedge_session";

export function buildSessionCookieOptions(
  maxAgeSeconds: number,
  isHttpsRequest = process.env.NODE_ENV === "production"
) {
  return {
    httpOnly: true,
    secure: isHttpsRequest,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
