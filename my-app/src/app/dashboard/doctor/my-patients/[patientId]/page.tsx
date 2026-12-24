import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { DoctorPatientDetailView } from "@/presentation/features/dashboards/doctor/DoctorPatientDetailView";

export const dynamic = "force-dynamic";

interface DoctorPatientDetailPageProps {
  params: Promise<{ patientId: string }>;
}

export default async function DoctorPatientDetailPage({
  params,
}: DoctorPatientDetailPageProps) {
  const user = await requireDashboardUser("doctor");
  const { patientId } = await params;

  return (
    <DoctorPatientDetailView
      user={user}
      patientId={decodeURIComponent(patientId)}
    />
  );
}
