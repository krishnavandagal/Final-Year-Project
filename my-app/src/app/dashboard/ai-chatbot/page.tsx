import type { Metadata } from "next";
import { requireDashboardUser } from "@/composition/serverDashboardAuth";
import { AiChatbotView } from "@/presentation/features/dashboards/shared/AiChatbotView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Chatbot | MediEdge AI",
  description: "Shared MediEdge AI hospital assistant workspace.",
};

export default async function DashboardAiChatbotPage() {
  const user = await requireDashboardUser();
  return <AiChatbotView user={user} />;
}
