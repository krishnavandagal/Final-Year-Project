import { AdminDashboardUseCases } from "@/application/use-cases/AdminDashboardUseCases";
import { AmbulanceDashboardUseCases } from "@/application/use-cases/AmbulanceDashboardUseCases";
import { AuthorizeDashboardRoleUseCase } from "@/application/use-cases/AuthorizeDashboardRoleUseCase";
import { DoctorDashboardUseCases } from "@/application/use-cases/DoctorDashboardUseCases";
import { NurseDashboardUseCases } from "@/application/use-cases/NurseDashboardUseCases";
import { ReceptionistDashboardUseCases } from "@/application/use-cases/ReceptionistDashboardUseCases";
import { createServerAuthUseCases } from "@/composition/serverAuthComposition";
import { PostgresAdminDashboardRepository } from "@/infrastructure/repositories/PostgresAdminDashboardRepository";
import { PostgresAmbulanceDashboardRepository } from "@/infrastructure/repositories/PostgresAmbulanceDashboardRepository";
import { PostgresDoctorDashboardRepository } from "@/infrastructure/repositories/PostgresDoctorDashboardRepository";
import { PostgresNurseDashboardRepository } from "@/infrastructure/repositories/PostgresNurseDashboardRepository";
import { PostgresReceptionistDashboardRepository } from "@/infrastructure/repositories/PostgresReceptionistDashboardRepository";

/**
 * Server-only composition root for all five role-based dashboard APIs.
 * Wires PostgreSQL repositories, transaction support, and verified session RBAC.
 */
export function createServerDashboardUseCases() {
  const { getCurrentUserUseCase, sessionCookieName } = createServerAuthUseCases();

  return {
    sessionCookieName,
    authorizeRoleUseCase: new AuthorizeDashboardRoleUseCase(getCurrentUserUseCase),
    adminUseCases: new AdminDashboardUseCases(new PostgresAdminDashboardRepository()),
    doctorUseCases: new DoctorDashboardUseCases(new PostgresDoctorDashboardRepository()),
    nurseUseCases: new NurseDashboardUseCases(new PostgresNurseDashboardRepository()),
    ambulanceUseCases: new AmbulanceDashboardUseCases(
      new PostgresAmbulanceDashboardRepository()
    ),
    receptionistUseCases: new ReceptionistDashboardUseCases(
      new PostgresReceptionistDashboardRepository()
    ),
  };
}
