import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { RoleProfileView } from "@/presentation/features/dashboards/shared/RoleProfileView";

export const dynamic = "force-dynamic";

export default async function DoctorProfilePage() {
  const user = await requireDashboardUser("doctor");
  return <RoleProfileView user={user} roleVariant="doctor" />;
}
