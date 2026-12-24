import { NextResponse } from "next/server";
import { createServerAuthUseCases } from "@/composition/serverAuthComposition";

interface RawLoginBody {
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
        authenticated: false,
        message: "Invalid JSON request body.",
      },
      { status: 400 }
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    typeof body.identifier !== "string" ||
    typeof body.password !== "string"
  ) {
    return NextResponse.json(
      {
        authenticated: false,
        message: "Identifier and password are required.",
      },
      { status: 400 }
    );
  }

  try {
    const {
      loginUseCase,
      sessionCookieName,
      buildSessionCookieOptions,
    } = createServerAuthUseCases();

    const result = await loginUseCase.execute({
      identifier: body.identifier,
      password: body.password,
      rememberMe: Boolean(body.rememberMe),
    });

    if (!result.success || !result.sessionCookie) {
      return NextResponse.json(
        {
          authenticated: false,
          message: result.message,
          fieldErrors: result.fieldErrors,
        },
        { status: result.statusCode }
      );
    }

    const response = NextResponse.json(
      {
        authenticated: true,
        message: result.message,
        user: result.user,
      },
      { status: 200 }
    );

    const forwardedProto = request.headers.get("x-forwarded-proto");
    const isHttpsRequest =
      forwardedProto === "https" || request.url.startsWith("https://");

    response.cookies.set(
      sessionCookieName,
      result.sessionCookie.token,
      buildSessionCookieOptions(
        result.sessionCookie.maxAgeSeconds,
        isHttpsRequest
      )
    );

    return response;
  } catch (error) {
    console.error(
      "Login API error:",
      error instanceof Error ? error.message : "Unexpected error"
    );

    return NextResponse.json(
      {
        authenticated: false,
        message: "An unexpected server error occurred. Please try again later.",
      },
      { status: 500 }
    );
  }
}
