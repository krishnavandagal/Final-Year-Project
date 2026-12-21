import { DashboardError } from "@/domain/exceptions/DashboardError";
import { IAdminDashboardRepository } from "@/domain/repositories/IAdminDashboardRepository";
import {
  assertPositiveId,
  assertValidEnum,
  BED_STATUSES,
} from "@/domain/value-objects/DashboardStatusPolicy";
import { AdminOverviewDto } from "@/application/dto/DashboardDtos";

const ALLOWED_SHIFT_STATUSES = [
  "On Duty",
  "Off Duty",
  "On Break",
  "On Call",
  "On Leave",
] as const;

export class AdminDashboardUseCases {
  constructor(private readonly repository: IAdminDashboardRepository) {}

  public async getOverview(): Promise<AdminOverviewDto> {
    const [metrics, recentActivities, notifications] = await Promise.all([
      this.repository.getOverviewMetrics(),
      this.repository.listActivities(8),
      this.repository.listNotifications(10),
    ]);

    return {
      metrics,
      recentActivities,
      unreadNotifications: notifications.filter((n) => !n.isRead),
    };
  }

  public listActivities(limit?: number) {
    return this.repository.listActivities(limit ?? 50);
  }

  public listNotifications(limit?: number) {
    return this.repository.listNotifications(limit ?? 50);
  }

  public async markNotificationRead(notificationId: unknown, actorUserId: string) {
    const id = assertPositiveId(notificationId, "notificationId");
    const updated = await this.repository.markNotificationRead(id, actorUserId);
    if (!updated) {
      throw new DashboardError("Notification not found.", 404, "NOT_FOUND");
    }
    return updated;
  }

  public listStaff() {
    return this.repository.listStaffDirectory();
  }

  public async updateStaffStatus(
    targetUserId: unknown,
    actorUserId: string,
    payload: { isActive?: unknown; shiftStatus?: unknown }
  ) {
    const userId = assertPositiveId(targetUserId, "userId");
    const updates: { isActive?: boolean; shiftStatus?: string } = {};

    if (payload.isActive !== undefined) {
      if (typeof payload.isActive !== "boolean") {
        throw new DashboardError("isActive must be a boolean.", 400, "VALIDATION_ERROR");
      }
      updates.isActive = payload.isActive;
    }

    if (payload.shiftStatus !== undefined) {
      updates.shiftStatus = assertValidEnum(
        payload.shiftStatus,
        ALLOWED_SHIFT_STATUSES,
        "shiftStatus"
      );
    }

    if (updates.isActive === undefined && updates.shiftStatus === undefined) {
      throw new DashboardError(
        "At least one of isActive or shiftStatus must be provided.",
        400,
        "VALIDATION_ERROR"
      );
    }

    const updated = await this.repository.updateStaffStatus(userId, actorUserId, updates);
    if (!updated) {
      throw new DashboardError("Staff member not found.", 404, "NOT_FOUND");
    }
    return updated;
  }

  public listDepartments() {
    return this.repository.listDepartments();
  }

  public listBeds() {
    return this.repository.listBeds();
  }

  public async updateBedStatus(
    bedId: unknown,
    status: unknown,
    actorUserId: string
  ) {
    const id = assertPositiveId(bedId, "bedId");
    const validStatus = assertValidEnum(status, BED_STATUSES, "bed status");
    const updated = await this.repository.updateBedStatus(id, validStatus, actorUserId);
    if (!updated) {
      throw new DashboardError("Hospital bed not found.", 404, "NOT_FOUND");
    }
    return updated;
  }
}
