import { withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Nurse"], ({ user, useCases }) =>
    useCases.nurseUseCases.listPatients(user.userId)
  );
}
