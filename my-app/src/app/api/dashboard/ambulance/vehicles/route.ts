import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Ambulance"], ({ user, useCases }) =>
    useCases.ambulanceUseCases.listVehicles(user.userId)
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Ambulance"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.ambulanceUseCases.updateVehicleStatus(user.userId, {
      ambulanceId: body.ambulanceId,
      status: body.status,
      currentLocation: body.currentLocation,
      notes: body.notes,
    });
  });
}
