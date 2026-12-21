import type { Metadata } from "next";
import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { AmbulanceDashboardView } from "@/presentation/features/dashboards/AmbulanceDashboardView";

export const metadata: Metadata = {
  title: "Ambulance Staff Dashboard | MediEdge AI",
  description: "Emergency dispatch, ambulance fleet status, pickup, and handover tracking.",
};

export default async function AmbulanceDashboardPage() {
  const user = await requireDashboardUser("ambulance");
  return <AmbulanceDashboardView user={user} />;
}
