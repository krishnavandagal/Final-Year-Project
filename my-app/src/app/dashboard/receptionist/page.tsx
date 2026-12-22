import type { Metadata } from "next";
import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { createServerEmergencyUseCases } from "@/composition/serverEmergencyComposition";
import { ReceptionistDashboardView } from "@/presentation/features/dashboards/ReceptionistDashboardView";

export const metadata: Metadata = {
  title: "Receptionist Dashboard | MediEdge AI",
  description: "Patient registration, appointment queue, and reception coordination.",
};

export default async function ReceptionistDashboardPage() {
  const user = await requireDashboardUser("receptionist");
  const { getEmergencyOverviewUseCase } = createServerEmergencyUseCases();
  const initialEmergencyOverview = await getEmergencyOverviewUseCase.execute();

  return (
    <ReceptionistDashboardView
      user={user}
      initialEmergencyOverview={initialEmergencyOverview}
    />
  );
}
