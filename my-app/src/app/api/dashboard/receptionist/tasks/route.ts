import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Receptionist"], ({ useCases }) =>
    useCases.receptionistUseCases.listTasks()
  );
}

export async function POST(request: Request) {
  return withDashboardAuth(
    ["Receptionist"],
    async ({ user, useCases }) => {
      const body = await readJsonBody(request);
      return useCases.receptionistUseCases.createTask(user.userId, {
        patientId: body.patientId,
        taskTitle: body.taskTitle,
        taskType: body.taskType,
        description: body.description,
        priority: body.priority,
        dueAt: body.dueAt,
      });
    },
    201
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Receptionist"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.receptionistUseCases.updateTaskStatus(user.userId, {
      taskId: body.taskId,
      status: body.status,
    });
  });
}

export async function DELETE(request: Request) {
  return withDashboardAuth(["Receptionist"], async ({ useCases }) => {
    const body = await readJsonBody(request);
    return useCases.receptionistUseCases.deleteTask(body.taskId);
  });
}
