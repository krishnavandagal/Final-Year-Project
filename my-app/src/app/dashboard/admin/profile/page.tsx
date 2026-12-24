import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { RoleProfileView } from "@/presentation/features/dashboards/shared/RoleProfileView";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const user = await requireDashboardUser("admin");
  return <RoleProfileView user={user} roleVariant="admin" />;
}
