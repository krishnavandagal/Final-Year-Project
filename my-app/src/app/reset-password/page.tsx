import type { Metadata } from "next";
import { ResetPasswordView } from "@/presentation/features/ResetPasswordView";

export const metadata: Metadata = {
  title: "Reset Password | MediEdge AI",
  description:
    "Create a strong new password to secure your MediEdge AI hospital workspace.",
};

export default function ResetPasswordPage() {
  return <ResetPasswordView />;
}
