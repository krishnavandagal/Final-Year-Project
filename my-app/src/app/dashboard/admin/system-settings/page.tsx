import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { AdminSystemSettingsView } from "@/presentation/features/dashboards/admin/AdminSystemSettingsView";

export const dynamic = "force-dynamic";

export default async function AdminSystemSettingsPage() {
  const user = await requireDashboardUser("admin");
  return <AdminSystemSettingsView user={user} />;
}
