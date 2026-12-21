import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { DashboardError } from "@/domain/exceptions/DashboardError";
import { StaffRoleName } from "@/domain/value-objects/DashboardStatusPolicy";
import { GetCurrentUserUseCase } from "@/application/use-cases/GetCurrentUserUseCase";

/**
 * Verifies the server-side session token and enforces role-based access control.
 * Never trusts roles provided by client headers, query params, or request bodies.
 */
export class AuthorizeDashboardRoleUseCase {
  constructor(private readonly getCurrentUserUseCase: GetCurrentUserUseCase) {}

  public async execute(
    token: string | undefined,
    allowedRoles: readonly StaffRoleName[]
  ): Promise<AuthenticatedUserProfile> {
    const user = await this.getCurrentUserUseCase.execute(token);
    if (!user) {
      throw new DashboardError(
        "Authentication required. Please sign in.",
        401,
        "UNAUTHENTICATED"
      );
    }

    if (!allowedRoles.includes(user.roleName as StaffRoleName)) {
      throw new DashboardError(
        "Access denied. Your role does not have permission for this dashboard resource.",
        403,
        "FORBIDDEN"
      );
    }

    return user;
  }
}
