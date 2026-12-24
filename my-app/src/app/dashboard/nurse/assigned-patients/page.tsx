import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { NurseAssignedPatientsView } from "@/presentation/features/dashboards/nurse/NurseAssignedPatientsView";

export const dynamic = "force-dynamic";

export default async function NurseAssignedPatientsPage() {
  const user = await requireDashboardUser("nurse");
  return <NurseAssignedPatientsView user={user} />;
}
