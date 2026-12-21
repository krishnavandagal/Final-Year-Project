import { ApiFetchResult, IDashboardGateway } from "@/application/interfaces/IDashboardGateway";

/**
 * Browser-safe HTTP adapter for calling role-protected dashboard API routes.
 */
export class HttpDashboardGateway implements IDashboardGateway {
  public async get<T>(endpoint: string): Promise<ApiFetchResult<T>> {
    const response = await fetch(endpoint, {
      method: "GET",
      credentials: "include",
    });

    const payload = (await response.json().catch(() => null)) as
      | (T & { message?: string; success?: boolean })
      | null;

    if (!response.ok || !payload) {
      return {
        ok: false,
        status: response.status,
        message: payload?.message || "Failed to load dashboard data.",
      };
    }

    return {
      ok: true,
      status: response.status,
      data: payload,
    };
  }

  public async mutate<T>(
    endpoint: string,
    method: "POST" | "PATCH" | "DELETE",
    body?: Record<string, unknown>
  ): Promise<ApiFetchResult<T>> {
    const response = await fetch(endpoint, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    });

    const payload = (await response.json().catch(() => null)) as
      | (T & { message?: string; success?: boolean })
      | null;

    if (!response.ok || !payload) {
      return {
        ok: false,
        status: response.status,
        message: payload?.message || "Failed to update dashboard resource.",
      };
    }

    return {
      ok: true,
      status: response.status,
      data: payload,
    };
  }
}
