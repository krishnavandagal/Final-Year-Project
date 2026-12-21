import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Ambulance"], ({ user, useCases }) =>
    useCases.ambulanceUseCases.listRequests(user.userId)
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Ambulance"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.ambulanceUseCases.updateRequestStatus(user.userId, {
      requestId: body.requestId,
      status: body.status,
      notes: body.notes,
    });
  });
}
