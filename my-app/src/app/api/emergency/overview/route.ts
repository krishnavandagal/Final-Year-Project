import { NextResponse } from "next/server";
import {
  createServerEmergencyUseCases,
  getAuthenticatedApiActor,
} from "@/composition/serverEmergencyComposition";

export async function GET() {
  try {
    const actor = await getAuthenticatedApiActor();
    if (!actor) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (actor.role !== "admin" && actor.role !== "receptionist") {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to access emergency dispatch data.",
        },
        { status: 403 }
      );
    }

    const { getEmergencyOverviewUseCase } = createServerEmergencyUseCases();
    const overview = await getEmergencyOverviewUseCase.execute();

    return NextResponse.json(
      {
        success: true,
        ...overview,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Emergency overview API error:",
      error instanceof Error ? error.message : "Unexpected error"
    );
    return NextResponse.json(
      { success: false, message: "Unable to load emergency and fleet data." },
      { status: 500 }
    );
  }
}
