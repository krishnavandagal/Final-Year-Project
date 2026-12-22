import { NextResponse } from "next/server";
import {
  createServerEmergencyUseCases,
  getAuthenticatedApiActor,
} from "@/composition/serverEmergencyComposition";

interface RawPatchFleetBody {
  status?: unknown;
  releaseAssignment?: unknown;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ ambulanceId: string }> }
) {
  let body: RawPatchFleetBody;

  try {
    body = (await request.json()) as RawPatchFleetBody;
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

    const { ambulanceId } = await context.params;
    const { updateAmbulanceAvailabilityUseCase } =
      createServerEmergencyUseCases();

    const result = await updateAmbulanceAvailabilityUseCase.execute({
      actorRole: actor.role,
      ambulanceId,
      status: typeof body.status === "string" ? body.status : "",
      releaseAssignment: Boolean(body.releaseAssignment),
    });

    return NextResponse.json(
      {
        success: result.success,
        message: result.message,
        ambulance: result.ambulance,
      },
      { status: result.statusCode }
    );
  } catch (error) {
    console.error(
      "Update ambulance availability API error:",
      error instanceof Error ? error.message : "Unexpected error"
    );
    return NextResponse.json(
      { success: false, message: "Unable to update ambulance availability." },
      { status: 500 }
    );
  }
}
