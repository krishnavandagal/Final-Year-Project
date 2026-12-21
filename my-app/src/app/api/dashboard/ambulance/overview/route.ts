import { withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Ambulance"], ({ user, useCases }) =>
    useCases.ambulanceUseCases.getOverview(user.userId)
  );
}
