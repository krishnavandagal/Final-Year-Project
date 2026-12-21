export type DashboardErrorStatusCode = 400 | 401 | 403 | 404 | 409;

/**
 * Domain error for dashboard authorization, validation, and entity lookup failures.
 */
export class DashboardError extends Error {
  public readonly statusCode: DashboardErrorStatusCode;
  public readonly code: string;

  constructor(
    message: string,
    statusCode: DashboardErrorStatusCode = 400,
    code = "DASHBOARD_ERROR"
  ) {
    super(message);
    this.name = "DashboardError";
    this.statusCode = statusCode;
    this.code = code;
  }
}
