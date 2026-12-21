import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Nurse"], ({ user, useCases }) =>
    useCases.nurseUseCases.listTasks(user.userId)
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Nurse"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.nurseUseCases.updateTaskStatus(user.userId, {
      taskId: body.taskId,
      status: body.status,
    });
  });
}
