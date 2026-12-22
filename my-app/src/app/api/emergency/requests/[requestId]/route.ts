import { NextResponse } from "next/server";
import {
  createServerEmergencyUseCases,
  getAuthenticatedApiActor,
} from "@/composition/serverEmergencyComposition";

interface RawPatchRequestBody {
  action?: unknown;
  ambulanceId?: unknown;
  status?: unknown;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ requestId: string }> }
) {
  let body: RawPatchRequestBody;

  try {
    body = (await request.json()) as RawPatchRequestBody;
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  try {
    const actor = await getAuthenticatedApiActor();
    if (!actor) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const { requestId } = await context.params;
    const { manageEmergencyRequestUseCase } = createServerEmergencyUseCases();

    if (body.action === "assign") {
      const result = await manageEmergencyRequestUseCase.assignAmbulance({
        actorRole: actor.role,
        requestId,
        ambulanceId:
          typeof body.ambulanceId === "string" ? body.ambulanceId : "",
      });

      return NextResponse.json(
        {
          success: result.success,
          message: result.message,
          request: result.request,
        },
        { status: result.statusCode }
      );
    }

    if (body.action === "status") {
      const result = await manageEmergencyRequestUseCase.updateStatus({
        actorRole: actor.role,
        requestId,
        status: typeof body.status === "string" ? body.status : "",
      });

      return NextResponse.json(
        {
          success: result.success,
          message: result.message,
          request: result.request,
        },
        { status: result.statusCode }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unsupported emergency request action." },
      { status: 400 }
    );
  } catch (error) {
    console.error(
      "Manage emergency request API error:",
      error instanceof Error ? error.message : "Unexpected error"
    );
    return NextResponse.json(
      { success: false, message: "Unable to update emergency request." },
      { status: 500 }
    );
  }
}
