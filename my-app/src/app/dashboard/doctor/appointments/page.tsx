import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { DoctorAppointmentsView } from "@/presentation/features/dashboards/doctor/DoctorAppointmentsView";

export const dynamic = "force-dynamic";

export default async function DoctorAppointmentsPage() {
  const user = await requireDashboardUser("doctor");
  return <DoctorAppointmentsView user={user} />;
}
