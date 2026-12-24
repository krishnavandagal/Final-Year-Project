import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { AdminDepartmentsView } from "@/presentation/features/dashboards/admin/AdminDepartmentsView";

export const dynamic = "force-dynamic";

export default async function AdminDepartmentsPage() {
  const user = await requireDashboardUser("admin");
  return <AdminDepartmentsView user={user} />;
}
