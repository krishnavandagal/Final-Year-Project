import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { ReceptionistAppointmentsView } from "@/presentation/features/dashboards/receptionist/ReceptionistAppointmentsView";

export const dynamic = "force-dynamic";

export default async function ReceptionistAppointmentSchedulingPage() {
  const user = await requireDashboardUser("receptionist");
  return <ReceptionistAppointmentsView user={user} />;
}
