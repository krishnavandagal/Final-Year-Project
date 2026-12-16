import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createServerAuthUseCases } from "@/composition/serverAuthComposition";

export async function GET() {
  try {
    const { getCurrentUserUseCase, sessionCookieName } = createServerAuthUseCases();
    const cookieStore = await cookies();
    const token = cookieStore.get(sessionCookieName)?.value;

    const user = await getCurrentUserUseCase.execute(token);
    if (!user) {
      return NextResponse.json(
        {
          authenticated: false,
          message: "Not authenticated.",
        },
        { status: 401 }
      );
    }

    return NextResponse.json(
      {
        authenticated: true,
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Auth session check error:",
      error instanceof Error ? error.message : "Unexpected error"
    );

    return NextResponse.json(
      {
        authenticated: false,
        message: "Unable to verify active session.",
      },
      { status: 500 }
    );
  }
}
