import type { Metadata } from "next";
import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { DoctorDashboardView } from "@/presentation/features/dashboards/DoctorDashboardView";

export const metadata: Metadata = {
  title: "Doctor Dashboard | MediEdge AI",
  description: "Patient consultations, medical records, and clinical workspace.",
};

export default async function DoctorDashboardPage() {
  const user = await requireDashboardUser("doctor");
  return <DoctorDashboardView user={user} />;
}
