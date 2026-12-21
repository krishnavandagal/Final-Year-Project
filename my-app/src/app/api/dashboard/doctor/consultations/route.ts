import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Doctor"], ({ user, useCases }) =>
    useCases.doctorUseCases.listConsultations(user.userId)
  );
}

export async function POST(request: Request) {
  return withDashboardAuth(
    ["Doctor"],
    async ({ user, useCases }) => {
      const body = await readJsonBody(request);
      return useCases.doctorUseCases.createConsultation(user.userId, {
        patientId: body.patientId,
        appointmentId: body.appointmentId,
        chiefComplaint: body.chiefComplaint,
        clinicalNotes: body.clinicalNotes,
        diagnosis: body.diagnosis,
        treatmentPlan: body.treatmentPlan,
        status: body.status,
      });
    },
    201
  );
}

export async function PATCH(request: Request) {
  return withDashboardAuth(["Doctor"], async ({ user, useCases }) => {
    const body = await readJsonBody(request);
    return useCases.doctorUseCases.updateConsultation(user.userId, {
      consultationId: body.consultationId,
      clinicalNotes: body.clinicalNotes,
      diagnosis: body.diagnosis,
      treatmentPlan: body.treatmentPlan,
      status: body.status,
    });
  });
}
