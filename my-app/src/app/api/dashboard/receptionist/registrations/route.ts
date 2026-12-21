import { readJsonBody, withDashboardAuth } from "@/lib/dashboardRouteHelper";

export async function GET() {
  return withDashboardAuth(["Receptionist"], ({ useCases }) =>
    useCases.receptionistUseCases.listRegistrations()
  );
}

export async function POST(request: Request) {
  return withDashboardAuth(
    ["Receptionist"],
    async ({ user, useCases }) => {
      const body = await readJsonBody(request);
      return useCases.receptionistUseCases.registerPatient(user.userId, {
        fullName: body.fullName,
        dateOfBirth: body.dateOfBirth,
        gender: body.gender,
        phone: body.phone,
        email: body.email,
        address: body.address,
        bloodGroup: body.bloodGroup,
        allergies: body.allergies,
      });
    },
    201
  );
}
