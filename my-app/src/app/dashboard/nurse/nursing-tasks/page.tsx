import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { NurseTasksView } from "@/presentation/features/dashboards/nurse/NurseTasksView";

export const dynamic = "force-dynamic";

export default async function NurseTasksPage() {
  const user = await requireDashboardUser("nurse");
  return <NurseTasksView user={user} />;
}
