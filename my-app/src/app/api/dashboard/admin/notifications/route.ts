import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Admin"], ({ useCases }) =>
    useCases.adminUseCases.listNotifications()
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Admin"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.adminUseCases.markNotificationRead(
      body.notificationId,
      user.userId
    );
  });
}
