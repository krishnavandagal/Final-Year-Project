import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Nurse"], ({ user, useCases }) =>
    useCases.nurseUseCases.listMedications(user.userId)
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Nurse"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.nurseUseCases.updateMedicationStatus(user.userId, {
      scheduleId: body.scheduleId,
      status: body.status,
      notes: body.notes,
    });
  });
}
