import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { DoctorMyPatientsView } from "@/presentation/features/dashboards/doctor/DoctorMyPatientsView";

export const dynamic = "force-dynamic";

export default async function DoctorMyPatientsPage() {
  const user = await requireDashboardUser("doctor");
  return <DoctorMyPatientsView user={user} />;
}
