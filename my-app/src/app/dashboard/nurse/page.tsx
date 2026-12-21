import type { Metadata } from "next";
import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { NurseDashboardView } from "@/presentation/features/dashboards/NurseDashboardView";

export const metadata: Metadata = {
  title: "Nurse Dashboard | MediEdge AI",
  description: "Patient monitoring, vitals, nursing tasks, and medication schedules.",
};

export default async function NurseDashboardPage() {
  const user = await requireDashboardUser("nurse");
  return <NurseDashboardView user={user} />;
}
