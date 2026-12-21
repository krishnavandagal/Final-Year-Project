import { HttpDashboardGateway } from "@/infrastructure/security/HttpDashboardGateway";

/**
 * Client-safe composition factory for dashboard UI hooks.
 */
export function createDashboardGateway() {
  return new HttpDashboardGateway();
}
