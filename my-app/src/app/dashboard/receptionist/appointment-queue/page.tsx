import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { ReceptionistQueueView } from "@/presentation/features/dashboards/receptionist/ReceptionistQueueView";

export const dynamic = "force-dynamic";

export default async function ReceptionistQueuePage() {
  const user = await requireDashboardUser("receptionist");
  return <ReceptionistQueueView user={user} />;
}
