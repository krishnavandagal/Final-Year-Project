import { NextResponse } from "next/server";
import { createServerRecoveryUseCases } from "@/composition/serverRecoveryComposition";

interface RawVerifyOtpBody {
  email?: unknown;
  code?: unknown;
}

export async function POST(request: Request) {
  let body: RawVerifyOtpBody;

  try {
    body = (await request.json()) as RawVerifyOtpBody;
  } catch {
    return NextResponse.json(
      {
        status: "validation_error",
        verified: false,
        message: "Invalid JSON request body.",
      },
      { status: 400 }
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    typeof body.email !== "string" ||
    typeof body.code !== "string"
  ) {
    return NextResponse.json(
      {
        status: "validation_error",
        verified: false,
        message: "Email and 6-digit verification code are required.",
      },
      { status: 400 }
    );
  }

  try {
    const {
      serverVerifyOtpUseCase,
      resetCookieName,
      buildResetAuthCookieOptions,
    } = createServerRecoveryUseCases();

    const result = await serverVerifyOtpUseCase.execute(body.email, body.code);

    const response = NextResponse.json(
      {
        status: result.status,
        verified: result.verified,
        attemptsRemaining: result.attemptsRemaining,
        message: result.message,
      },
      { status: result.statusCode }
    );

    if (result.verified && result.resetAuthorizationCookie) {
      response.cookies.set(
        resetCookieName,
        result.resetAuthorizationCookie.token,
        buildResetAuthCookieOptions(result.resetAuthorizationCookie.maxAgeSeconds)
      );
    }

    return response;
  } catch (error) {
    console.error(
      "Verify OTP API error:",
      error instanceof Error ? error.message : "Unexpected error"
    );

    return NextResponse.json(
      {
        status: "error",
        verified: false,
        message: "An unexpected server error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
