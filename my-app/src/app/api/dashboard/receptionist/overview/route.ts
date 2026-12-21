import { withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Receptionist"], ({ useCases }) =>
    useCases.receptionistUseCases.getOverview()
  );
}
