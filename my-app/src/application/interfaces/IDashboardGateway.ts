export interface ApiFetchResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  message?: string;
}

/**
 * Browser-safe HTTP gateway contract for communicating with role-protected dashboard APIs.
 */
export interface IDashboardGateway {
  get<T>(endpoint: string): Promise<ApiFetchResult<T>>;
  mutate<T>(
    endpoint: string,
    method: "POST" | "PATCH" | "DELETE",
    body?: Record<string, unknown>
  ): Promise<ApiFetchResult<T>>;
}
