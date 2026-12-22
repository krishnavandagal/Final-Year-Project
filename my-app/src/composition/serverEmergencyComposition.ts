import { cookies } from "next/headers";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  DashboardRoleKey,
  resolveDashboardRole,
} from "@/domain/value-objects/DashboardRole";
import { CreateEmergencyRequestUseCase } from "@/application/use-cases/CreateEmergencyRequestUseCase";
import { GetEmergencyOverviewUseCase } from "@/application/use-cases/GetEmergencyOverviewUseCase";
import { ManageEmergencyRequestUseCase } from "@/application/use-cases/ManageEmergencyRequestUseCase";
import { UpdateAmbulanceAvailabilityUseCase } from "@/application/use-cases/UpdateAmbulanceAvailabilityUseCase";
import { createServerAuthUseCases } from "@/composition/serverAuthComposition";
import { PostgresEmergencyFleetRepository } from "@/infrastructure/repositories/PostgresEmergencyFleetRepository";

export function createServerEmergencyUseCases() {
  const repository = new PostgresEmergencyFleetRepository();

  return {
    getEmergencyOverviewUseCase: new GetEmergencyOverviewUseCase(repository),
    createEmergencyRequestUseCase: new CreateEmergencyRequestUseCase(repository),
    manageEmergencyRequestUseCase: new ManageEmergencyRequestUseCase(repository),
    updateAmbulanceAvailabilityUseCase: new UpdateAmbulanceAvailabilityUseCase(
      repository
    ),
  };
}

/**
 * Resolves the authenticated API user and canonical role from the HttpOnly session cookie.
 */
export async function getAuthenticatedApiActor(): Promise<{
  user: AuthenticatedUserProfile;
  role: DashboardRoleKey;
} | null> {
  const { getCurrentUserUseCase, sessionCookieName } = createServerAuthUseCases();
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  const user = await getCurrentUserUseCase.execute(token);

  if (!user) {
    return null;
  }

  const role = resolveDashboardRole(user);
  if (!role) {
    return null;
  }

  return { user, role };
}
