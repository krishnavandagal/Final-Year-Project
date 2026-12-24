import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { ReceptionistPatientRegistrationView } from "@/presentation/features/dashboards/receptionist/ReceptionistPatientRegistrationView";

export const dynamic = "force-dynamic";

export default async function ReceptionistPatientRegistrationPage() {
  const user = await requireDashboardUser("receptionist");
  return <ReceptionistPatientRegistrationView user={user} />;
}
