import { NextResponse } from "next/server";
import {
  createServerEmergencyUseCases,
  getAuthenticatedApiActor,
} from "@/composition/serverEmergencyComposition";

interface RawCreateEmergencyBody {
  patientName?: unknown;
  patientIdentifier?: unknown;
  contactNumber?: unknown;
  emergencyType?: unknown;
  priority?: unknown;
  emergencyDetails?: unknown;
  pickupLocation?: unknown;
  hospitalDestination?: unknown;
  additionalInstructions?: unknown;
}

export async function POST(request: Request) {
  let body: RawCreateEmergencyBody;

  try {
    body = (await request.json()) as RawCreateEmergencyBody;
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { success: false, message: "Request body is required." },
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

    const { createEmergencyRequestUseCase } = createServerEmergencyUseCases();
    const result = await createEmergencyRequestUseCase.execute({
      actorUserId: actor.user.userId,
      actorRole: actor.role,
      input: {
        patientName: typeof body.patientName === "string" ? body.patientName : "",
        patientIdentifier:
          typeof body.patientIdentifier === "string"
            ? body.patientIdentifier
            : undefined,
        contactNumber:
          typeof body.contactNumber === "string" ? body.contactNumber : "",
        emergencyType:
          typeof body.emergencyType === "string" ? body.emergencyType : "",
        priority: typeof body.priority === "string" ? body.priority : "",
        emergencyDetails:
          typeof body.emergencyDetails === "string"
            ? body.emergencyDetails
            : undefined,
        pickupLocation:
          typeof body.pickupLocation === "string" ? body.pickupLocation : "",
        hospitalDestination:
          typeof body.hospitalDestination === "string"
            ? body.hospitalDestination
            : "",
        additionalInstructions:
          typeof body.additionalInstructions === "string"
            ? body.additionalInstructions
            : undefined,
      },
    });

    return NextResponse.json(
      {
        success: result.success,
        message: result.message,
        fieldErrors: result.fieldErrors,
        request: result.request,
      },
      { status: result.statusCode }
    );
  } catch (error) {
    console.error(
      "Create emergency request API error:",
      error instanceof Error ? error.message : "Unexpected error"
    );
    return NextResponse.json(
      { success: false, message: "Unable to register ambulance request." },
      { status: 500 }
    );
  }
}
