import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Ambulance"], ({ user, useCases }) =>
    useCases.ambulanceUseCases.listHandovers(user.userId)
  );
}

export async function POST(request: Request) {
  return withDashboardAuth(
    ["Ambulance"],
    async ({ user, useCases }) => {
      const body = await readJsonBody(request);
      return useCases.ambulanceUseCases.createHandover(user.userId, {
        requestId: body.requestId,
        ambulanceId: body.ambulanceId,
        receivingDepartmentId: body.receivingDepartmentId,
        triageLevel: body.triageLevel,
        clinicalSummary: body.clinicalSummary,
        interventionsGiven: body.interventionsGiven,
      });
    },
    201
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Ambulance"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.ambulanceUseCases.updateHandoverStatus(user.userId, {
      handoverId: body.handoverId,
      handoverStatus: body.handoverStatus,
    });
  });
}
