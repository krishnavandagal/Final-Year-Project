import type { Metadata } from "next";
import { LoginPageView } from "@/presentation/features/LoginPageView";

export const metadata: Metadata = {
  title: "Sign In | MediEdge AI",
  description:
    "Sign in to MediEdge AI — Smart, Secure, Local hospital intelligence platform.",
};

export default function LoginPage() {
  return <LoginPageView />;
}
