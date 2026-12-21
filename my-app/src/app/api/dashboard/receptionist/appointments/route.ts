import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Receptionist"], ({ useCases }) =>
    useCases.receptionistUseCases.listAppointments()
  );
}

export async function POST(request: Request) {
  return withDashboardAuth(
    ["Receptionist"],
    async ({ user, useCases }) => {
      const body = await readJsonBody(request);
      return useCases.receptionistUseCases.createAppointment(user.userId, {
        patientId: body.patientId,
        doctorId: body.doctorId,
        departmentId: body.departmentId,
        scheduledStart: body.scheduledStart,
        scheduledEnd: body.scheduledEnd,
        visitType: body.visitType,
        reason: body.reason,
      });
    },
    201
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Receptionist"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.receptionistUseCases.updateAppointmentStatus(user.userId, {
      appointmentId: body.appointmentId,
      status: body.status,
    });
  });
}
