import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { NurseCareUpdatesView } from "@/presentation/features/dashboards/nurse/NurseCareUpdatesView";

export const dynamic = "force-dynamic";

export default async function NurseCareUpdatesPage() {
  const user = await requireDashboardUser("nurse");
  return <NurseCareUpdatesView user={user} />;
}
