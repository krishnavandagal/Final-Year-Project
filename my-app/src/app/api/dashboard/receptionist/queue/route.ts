import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Receptionist"], ({ useCases }) =>
    useCases.receptionistUseCases.listQueue()
  );
}

export async function POST(request: Request) {
  return withDashboardAuth(
    ["Receptionist"],
    async ({ user, useCases }) => {
      const body = await readJsonBody(request);
      return useCases.receptionistUseCases.createCheckin(user.userId, {
        patientId: body.patientId,
        appointmentId: body.appointmentId,
        departmentId: body.departmentId,
        assignedDoctorId: body.assignedDoctorId,
        visitReason: body.visitReason,
        priority: body.priority,
      });
    },
    201
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Receptionist"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.receptionistUseCases.updateQueueStatus(user.userId, {
      checkinId: body.checkinId,
      queueStatus: body.queueStatus,
    });
  });
}
