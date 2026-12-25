import { NextResponse } from "next/server";
import { createServerAuthUseCases } from "@/composition/serverAuthComposition";

interface RawLoginBody {
  email?: unknown;
  identifier?: unknown;
  password?: unknown;
  rememberMe?: unknown;
}

export async function POST(request: Request) {
  let body: RawLoginBody;

  try {
    body = (await request.json()) as RawLoginBody;
  } catch {
    return NextResponse.json(
      {
        success: false,
        authenticated: false,
        message: "Invalid JSON request body.",
      },
      { status: 400 }
    );
  }

  const rawIdentifier =
    typeof body?.email === "string" ? body.email : body?.identifier;

  if (
    !body ||
    typeof body !== "object" ||
    typeof rawIdentifier !== "string" ||
    typeof body.password !== "string"
  ) {
    return NextResponse.json(
      {
        success: false,
        authenticated: false,
        message: "Email and password are required.",
      },
      { status: 400 }
    );
  }

  try {
    const {
      loginUseCase,
      sessionCookieName,
      buildSessionCookieOptions,
      isHttpsRequest,
    } = createServerAuthUseCases();

    const result = await loginUseCase.execute({
      identifier: rawIdentifier,
      password: body.password,
      rememberMe: Boolean(body.rememberMe),
    });

    if (!result.success || !result.sessionCookie) {
      return NextResponse.json(
        {
          success: false,
          authenticated: false,
          message: result.message,
          fieldErrors: result.fieldErrors,
        },
        { status: result.statusCode }
      );
    }

    const response = NextResponse.json(
      {
        success: true,
        authenticated: true,
        message: result.message,
        user: result.user,
      },
      { status: 200 }
    );

    response.cookies.set(
      sessionCookieName,
      result.sessionCookie.token,
<<<<<<< HEAD
      buildSessionCookieOptions(result.sessionCookie.maxAgeSeconds)
=======
      buildSessionCookieOptions(
        result.sessionCookie.maxAgeSeconds,
        isHttpsRequest(request)
      )
>>>>>>> 8944206231452003709e8168a0a56cdb1b3f60af
    );

    return response;
  } catch (error) {
    console.error(
      "Login API error:",
      error instanceof Error ? error.message : "Unexpected error"
    );

    return NextResponse.json(
      {
        success: false,
        authenticated: false,
        message: "An unexpected server error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
