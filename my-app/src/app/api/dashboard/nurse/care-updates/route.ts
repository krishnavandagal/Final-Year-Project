import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Nurse"], ({ user, useCases }) =>
    useCases.nurseUseCases.listCareUpdates(user.userId)
  );
}

export async function POST(request: Request) {
  return withDashboardAuth(
    ["Nurse"],
    async ({ user, useCases }) => {
      const body = await readJsonBody(request);
      return useCases.nurseUseCases.createCareUpdate(user.userId, {
        patientId: body.patientId,
        admissionId: body.admissionId,
        shift: body.shift,
        careCategory: body.careCategory,
        summary: body.summary,
        followUpNeeded: body.followUpNeeded,
      });
    },
    201
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Nurse"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.nurseUseCases.updateCareUpdate(user.userId, {
      careUpdateId: body.careUpdateId,
      status: body.status,
      summary: body.summary,
      followUpNeeded: body.followUpNeeded,
    });
  });
}
