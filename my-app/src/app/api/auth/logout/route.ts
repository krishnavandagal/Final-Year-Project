import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createServerAuthUseCases } from "@/composition/serverAuthComposition";

export async function POST() {
  try {
    const {
      logoutUseCase,
      sessionCookieName,
      buildSessionCookieOptions,
    } = createServerAuthUseCases();

    const cookieStore = await cookies();
    const token = cookieStore.get(sessionCookieName)?.value;

    await logoutUseCase.execute(token);

    const response = NextResponse.json(
      {
        success: true,
        message: "Logged out successfully.",
      },
      { status: 200 }
    );

    response.cookies.set(sessionCookieName, "", buildSessionCookieOptions(0));
    return response;
  } catch (error) {
    console.error(
      "Logout API error:",
      error instanceof Error ? error.message : "Unexpected error"
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to complete logout.",
      },
      { status: 500 }
    );
  }
}
