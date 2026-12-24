import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { AdminPatientRecordsView } from "@/presentation/features/dashboards/admin/AdminPatientRecordsView";

export const dynamic = "force-dynamic";

export default async function AdminPatientRecordsPage() {
  const user = await requireDashboardUser("admin");
  return <AdminPatientRecordsView user={user} />;
}
