import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createServerRecoveryUseCases } from "@/composition/serverRecoveryComposition";

interface RawResetPasswordBody {
  newPassword?: unknown;
  confirmPassword?: unknown;
}

export async function POST(request: Request) {
  let body: RawResetPasswordBody;

  try {
    body = (await request.json()) as RawResetPasswordBody;
  } catch {
    return NextResponse.json(
      {
        success: false,
        status: "validation_error",
        updated: false,
        message: "Invalid JSON request body.",
      },
      { status: 400 }
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    typeof body.newPassword !== "string" ||
    typeof body.confirmPassword !== "string"
  ) {
    return NextResponse.json(
      {
        success: false,
        status: "validation_error",
        updated: false,
        message: "New password and password confirmation are required.",
      },
      { status: 400 }
    );
  }

  try {
    const {
      serverResetPasswordUseCase,
      resetCookieName,
      buildResetAuthCookieOptions,
    } = createServerRecoveryUseCases();

    const cookieStore = await cookies();
    const resetToken = cookieStore.get(resetCookieName)?.value;

    const result = await serverResetPasswordUseCase.execute({
      resetToken,
      newPassword: body.newPassword,
      confirmPassword: body.confirmPassword,
    });

    const response = NextResponse.json(
      {
        success: Boolean(result.success),
        status: result.status,
        updated: result.updated,
        message: result.message,
        newPasswordError: result.newPasswordError,
        confirmPasswordError: result.confirmPasswordError,
      },
      { status: result.statusCode }
    );

    if (result.updated) {
      response.cookies.set(resetCookieName, "", buildResetAuthCookieOptions(0));
    }

    return response;
  } catch (error) {
    console.error(
      "Reset password API error:",
      error instanceof Error ? error.message : "Unexpected error"
    );

    return NextResponse.json(
      {
        success: false,
        status: "error",
        updated: false,
        message: "An unexpected server error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
