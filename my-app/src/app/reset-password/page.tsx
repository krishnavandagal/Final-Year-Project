import type { Metadata } from "next";
import { cookies } from "next/headers";
import { createServerRecoveryUseCases } from "@/composition/serverRecoveryComposition";
import { ResetPasswordView } from "@/presentation/features/ResetPasswordView";

export const metadata: Metadata = {
  title: "Reset Password | MediEdge AI",
  description:
    "Create a strong new password to secure your MediEdge AI hospital workspace.",
};

export default async function ResetPasswordPage() {
  const { validateResetSessionUseCase, resetCookieName } =
    createServerRecoveryUseCases();
  const cookieStore = await cookies();
  const resetToken = cookieStore.get(resetCookieName)?.value;
  const hasVerifiedSession = await validateResetSessionUseCase.execute(resetToken);

  return <ResetPasswordView hasVerifiedSession={hasVerifiedSession} />;
}
