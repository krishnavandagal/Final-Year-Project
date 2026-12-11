import type { Metadata } from "next";
import { VerifyEmailView } from "@/presentation/features/VerifyEmailView";

export const metadata: Metadata = {
  title: "Verify Email | MediEdge AI",
  description:
    "Verify your registered email address with a 6-digit security code for MediEdge AI.",
};

export default function VerifyEmailPage() {
  return <VerifyEmailView />;
}
