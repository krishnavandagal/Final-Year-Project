import { NextResponse } from "next/server";
import { createServerRecoveryUseCases } from "@/composition/serverRecoveryComposition";

interface RawForgotPasswordBody {
  email?: unknown;
}

export async function POST(request: Request) {
  let body: RawForgotPasswordBody;

  try {
    body = (await request.json()) as RawForgotPasswordBody;
  } catch {
    return NextResponse.json(
      {
        success: false,
        status: "validation_error",
        sent: false,
        message: "Invalid JSON request body.",
      },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || typeof body.email !== "string") {
    return NextResponse.json(
      {
        success: false,
        status: "validation_error",
        sent: false,
        message: "Email address is required.",
      },
      { status: 400 }
    );
  }

  try {
    const { requestPasswordResetOtpUseCase } = createServerRecoveryUseCases();
    const result = await requestPasswordResetOtpUseCase.execute(body.email);

    return NextResponse.json(
      {
        success: Boolean(result.success),
        status: result.status,
        sent: result.sent,
        cooldownSeconds: result.cooldownSeconds,
        expiresInMinutes: result.expiresInMinutes,
        emailDelivered: result.emailDelivered,
        ...(result.devOtp ? { devOtp: result.devOtp } : {}),
        message: result.message,
      },
      { status: result.statusCode ?? (result.sent ? 200 : 400) }
    );
  } catch (error) {
    console.error(
      "Forgot password API error:",
      error instanceof Error ? error.message : "Unexpected error"
    );

    return NextResponse.json(
      {
        success: false,
        status: "error",
        sent: false,
        message: "An unexpected server error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
