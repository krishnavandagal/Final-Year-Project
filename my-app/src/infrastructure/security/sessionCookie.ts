export const AUTH_SESSION_COOKIE_NAME = "mediedge_session";

export function isHttpsRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  return forwardedProto === "https" || request.url.startsWith("https://");
}

export function buildSessionCookieOptions(
  maxAgeSeconds: number,
  httpsRequest = process.env.NODE_ENV === "production"
) {
  return {
    httpOnly: true,
    secure: httpsRequest,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
