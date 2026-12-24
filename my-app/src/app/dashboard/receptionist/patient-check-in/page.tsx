import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { ReceptionistCheckInView } from "@/presentation/features/dashboards/receptionist/ReceptionistCheckInView";

export const dynamic = "force-dynamic";

export default async function ReceptionistCheckInPage() {
  const user = await requireDashboardUser("receptionist");
  return <ReceptionistCheckInView user={user} />;
}
