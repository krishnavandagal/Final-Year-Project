import {
  AdminOverviewMetrics,
  DepartmentSummaryItem,
  HospitalActivityItem,
  HospitalBedItem,
  StaffDirectoryItem,
  SystemNotificationItem,
} from "@/domain/entities/DashboardEntities";
import { BedStatus } from "@/domain/value-objects/DashboardStatusPolicy";

export interface IAdminDashboardRepository {
  getOverviewMetrics(): Promise<AdminOverviewMetrics>;
  listActivities(limit?: number): Promise<HospitalActivityItem[]>;
  listNotifications(limit?: number): Promise<SystemNotificationItem[]>;
  markNotificationRead(notificationId: string, actorUserId: string): Promise<SystemNotificationItem | null>;
  listStaffDirectory(): Promise<StaffDirectoryItem[]>;
  updateStaffStatus(
    targetUserId: string,
    actorUserId: string,
    updates: { isActive?: boolean; shiftStatus?: string }
  ): Promise<StaffDirectoryItem | null>;
  listDepartments(): Promise<DepartmentSummaryItem[]>;
  listBeds(): Promise<HospitalBedItem[]>;
  updateBedStatus(
    bedId: string,
    status: BedStatus,
    actorUserId: string
  ): Promise<HospitalBedItem | null>;
}
