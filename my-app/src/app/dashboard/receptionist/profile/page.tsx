import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { RoleProfileView } from "@/presentation/features/dashboards/shared/RoleProfileView";

export const dynamic = "force-dynamic";

export default async function ReceptionistProfilePage() {
  const user = await requireDashboardUser("receptionist");
  return <RoleProfileView user={user} roleVariant="receptionist" />;
}
