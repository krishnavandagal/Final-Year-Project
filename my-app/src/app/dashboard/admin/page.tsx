import type { Metadata } from "next";
import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { AdminDashboardView } from "@/presentation/features/dashboards/AdminDashboardView";

export const metadata: Metadata = {
  title: "Admin Dashboard | MediEdge AI",
  description: "Hospital administration, monitoring, and analytics workspace.",
};

export default async function AdminDashboardPage() {
  const user = await requireDashboardUser("admin");
  return <AdminDashboardView user={user} />;
}
