import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Doctor"], ({ user, useCases }) =>
    useCases.doctorUseCases.listAppointments(user.userId)
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Doctor"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.doctorUseCases.updateAppointmentStatus(user.userId, {
      appointmentId: body.appointmentId,
      status: body.status,
      notes: body.notes,
    });
  });
}
