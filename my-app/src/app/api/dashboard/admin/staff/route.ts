import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Admin"], ({ useCases }) =>
    useCases.adminUseCases.listStaff()
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Admin"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.adminUseCases.updateStaffStatus(body.userId, user.userId, {
      isActive: body.isActive,
      shiftStatus: body.shiftStatus,
    });
  });
}
