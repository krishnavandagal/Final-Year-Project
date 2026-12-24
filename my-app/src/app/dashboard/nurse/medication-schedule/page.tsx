import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { NurseMedicationScheduleView } from "@/presentation/features/dashboards/nurse/NurseMedicationScheduleView";

export const dynamic = "force-dynamic";

export default async function NurseMedicationSchedulePage() {
  const user = await requireDashboardUser("nurse");
  return <NurseMedicationScheduleView user={user} />;
}
