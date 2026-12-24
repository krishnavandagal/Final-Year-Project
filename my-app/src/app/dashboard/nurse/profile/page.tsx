import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { RoleProfileView } from "@/presentation/features/dashboards/shared/RoleProfileView";

export const dynamic = "force-dynamic";

export default async function NurseProfilePage() {
  const user = await requireDashboardUser("nurse");
  return <RoleProfileView user={user} roleVariant="nurse" />;
}
