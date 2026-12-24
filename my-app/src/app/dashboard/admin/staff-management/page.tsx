import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { AdminStaffManagementView } from "@/presentation/features/dashboards/admin/AdminStaffManagementView";

export const dynamic = "force-dynamic";

export default async function AdminStaffManagementPage() {
  const user = await requireDashboardUser("admin");
  return <AdminStaffManagementView user={user} />;
}
