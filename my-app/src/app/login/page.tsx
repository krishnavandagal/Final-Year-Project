import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getOptionalDashboardUser } from "@/composition/serverDashboardAuth";
import { getDashboardPathForUser } from "@/domain/value-objects/DashboardRole";
import { LoginPageView } from "@/presentation/features/LoginPageView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In | MediEdge AI",
  description:
    "Sign in to MediEdge AI — Smart, Secure, Local hospital intelligence platform.",
};

export default async function LoginPage() {
  const user = await getOptionalDashboardUser();
  if (user) {
    redirect(getDashboardPathForUser(user));
  }

  return <LoginPageView />;
}
