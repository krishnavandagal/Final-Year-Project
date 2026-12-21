import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { DashboardError } from "@/domain/exceptions/DashboardError";
import { StaffRoleName } from "@/domain/value-objects/DashboardStatusPolicy";
import { createServerDashboardUseCases } from "@/composition/serverDashboardComposition";

export type DashboardUseCasesBundle = ReturnType<typeof createServerDashboardUseCases>;

export interface AuthorizedDashboardContext {
  user: AuthenticatedUserProfile;
  useCases: DashboardUseCasesBundle;
}

/**
 * Authenticates the server-side session cookie, verifies the user's database role,
 * and translates domain/validation errors into uniform HTTP responses.
 */
export async function withDashboardAuth<T>(
  allowedRoles: readonly StaffRoleName[],
  handler: (ctx: AuthorizedDashboardContext) => Promise<T>,
  successStatus = 200
): Promise<NextResponse> {
  try {
    const useCases = createServerDashboardUseCases();
    const cookieStore = await cookies();
    const token = cookieStore.get(useCases.sessionCookieName)?.value;

    const user = await useCases.authorizeRoleUseCase.execute(token, allowedRoles);
    const data = await handler({ user, useCases });

    return NextResponse.json(
      {
        success: true,
        role: user.roleName,
        data,
      },
      { status: successStatus }
    );
  } catch (error) {
    if (error instanceof DashboardError) {
      return NextResponse.json(
        {
          success: false,
          code: error.code,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    console.error(
      "Dashboard API error:",
      error instanceof Error ? error.message : "Unexpected error"
    );

    return NextResponse.json(
      {
        success: false,
        code: "INTERNAL_ERROR",
        message: "An unexpected server error occurred.",
      },
      { status: 500 }
    );
  }
}

export async function readJsonBody(
  request: Request
): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new DashboardError("Invalid JSON request body.", 400, "INVALID_JSON");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new DashboardError("Request body must be a JSON object.", 400, "INVALID_JSON");
  }

  return body as Record<string, unknown>;
}
