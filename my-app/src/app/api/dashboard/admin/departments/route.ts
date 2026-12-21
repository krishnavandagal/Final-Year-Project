import { withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Admin"], ({ useCases }) =>
    useCases.adminUseCases.listDepartments()
  );
}
