import { withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Doctor"], ({ user, useCases }) =>
    useCases.doctorUseCases.listPatients(user.userId)
  );
}
