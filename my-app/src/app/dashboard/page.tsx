import { redirect } from "next/navigation";
import { getDashboardPathForUser } from "@/domain/value-objects/DashboardRole";
import { requireDashboardUser } from "@/composition/serverDashboardAuth";

/**
 * Centralized `/dashboard` entry point redirecting each authenticated user
 * to their role-specific workspace.
 */
export default async function DashboardIndexPage() {
  const user = await requireDashboardUser();
  redirect(getDashboardPathForUser(user));
}
