import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  DashboardRoleKey,
  getDashboardPathForUser,
  resolveDashboardRole,
} from "@/domain/value-objects/DashboardRole";
import { createServerAuthUseCases } from "@/composition/serverAuthComposition";

/**
 * Returns the authenticated user if a valid session cookie exists, or `null` otherwise.
 * Memoized per server request with React `cache` to avoid duplicate DB lookups.
 */
export const getOptionalDashboardUser = cache(
  async (): Promise<AuthenticatedUserProfile | null> => {
    const { getCurrentUserUseCase, sessionCookieName } =
      createServerAuthUseCases();
    const cookieStore = await cookies();
    const token = cookieStore.get(sessionCookieName)?.value;

    const user = await getCurrentUserUseCase.execute(token);
    if (!user || !resolveDashboardRole(user)) {
      return null;
    }

    return user;
  }
);

/**
 * Server-side guard for all dashboard routes.
 * - Unauthenticated requests are redirected to `/login`.
 * - Authenticated users accessing another role's URL are redirected to their own dashboard.
 */
export async function requireDashboardUser(
  expectedRole?: DashboardRoleKey
): Promise<AuthenticatedUserProfile> {
  const user = await getOptionalDashboardUser();
  if (!user) {
    redirect("/login");
  }

  const userRole = resolveDashboardRole(user);
  if (!userRole) {
    redirect("/login");
  }

  if (expectedRole && userRole !== expectedRole) {
    redirect(getDashboardPathForUser(user));
  }

  return user;
}
