import {
  AdminOverviewMetrics,
  DepartmentSummaryItem,
  HospitalActivityItem,
  HospitalBedItem,
  StaffDirectoryItem,
  SystemNotificationItem,
} from "@/domain/entities/DashboardEntities";
import { IAdminDashboardRepository } from "@/domain/repositories/IAdminDashboardRepository";
import { BedStatus } from "@/domain/value-objects/DashboardStatusPolicy";
import { query, withTransaction } from "@/infrastructure/database/dbClient";

function toIso(value: Date | string | null | undefined): string {
  if (!value) return "";
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export class PostgresAdminDashboardRepository implements IAdminDashboardRepository {
  public async getOverviewMetrics(): Promise<AdminOverviewMetrics> {
    const result = await query<{
      total_staff: number;
      active_staff: number;
      total_departments: number;
      total_patients: number;
      active_admissions: number;
      total_beds: number;
      available_beds: number;
      occupied_beds: number;
      unread_notifications: number;
      active_emergencies: number;
    }>(`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS total_staff,
        (SELECT COUNT(*)::int FROM users WHERE is_active = TRUE) AS active_staff,
        (SELECT COUNT(*)::int FROM departments WHERE is_active = TRUE) AS total_departments,
        (SELECT COUNT(*)::int FROM patients) AS total_patients,
        (SELECT COUNT(*)::int FROM admissions WHERE status = 'Admitted') AS active_admissions,
        (SELECT COUNT(*)::int FROM beds) AS total_beds,
        (SELECT COUNT(*)::int FROM beds WHERE status = 'Available') AS available_beds,
        (SELECT COUNT(*)::int FROM beds WHERE status = 'Occupied') AS occupied_beds,
        (SELECT COUNT(*)::int FROM system_notifications WHERE is_read = FALSE) AS unread_notifications,
        (SELECT COUNT(*)::int FROM emergency_requests WHERE status NOT IN ('Handed Over', 'Cancelled')) AS active_emergencies
    `);

    const row = result.rows[0];
    return {
      totalStaff: row.total_staff,
      activeStaff: row.active_staff,
      totalDepartments: row.total_departments,
      totalPatients: row.total_patients,
      activeAdmissions: row.active_admissions,
      totalBeds: row.total_beds,
      availableBeds: row.available_beds,
      occupiedBeds: row.occupied_beds,
      unreadNotifications: row.unread_notifications,
      activeEmergencies: row.active_emergencies,
    };
  }

  public async listActivities(limit = 50): Promise<HospitalActivityItem[]> {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const result = await query<{
      activity_id: string;
      actor_user_id: string | null;
      actor_name: string | null;
      department_id: string | null;
      department_name: string | null;
      activity_type: string;
      title: string;
      description: string;
      severity: string;
      entity_type: string | null;
      entity_id: string | null;
      created_at: Date;
    }>(
      `
      SELECT
        ha.activity_id::text AS activity_id,
        ha.actor_user_id::text AS actor_user_id,
        u.full_name AS actor_name,
        ha.department_id::text AS department_id,
        d.department_name,
        ha.activity_type,
        ha.title,
        ha.description,
        ha.severity,
        ha.entity_type,
        ha.entity_id::text AS entity_id,
        ha.created_at
      FROM hospital_activities ha
      LEFT JOIN users u ON u.user_id = ha.actor_user_id
      LEFT JOIN departments d ON d.department_id = ha.department_id
      ORDER BY ha.created_at DESC
      LIMIT $1
      `,
      [safeLimit]
    );

    return result.rows.map((r) => ({
      activityId: r.activity_id,
      actorUserId: r.actor_user_id,
      actorName: r.actor_name,
      departmentId: r.department_id,
      departmentName: r.department_name,
      activityType: r.activity_type,
      title: r.title,
      description: r.description,
      severity: r.severity,
      entityType: r.entity_type,
      entityId: r.entity_id,
      createdAt: toIso(r.created_at),
    }));
  }

  public async listNotifications(limit = 50): Promise<SystemNotificationItem[]> {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const result = await query<{
      notification_id: string;
      target_role_id: string | null;
      target_role_name: string | null;
      target_user_id: string | null;
      title: string;
      message: string;
      severity: string;
      category: string;
      is_read: boolean;
      read_at: Date | null;
      created_at: Date;
    }>(
      `
      SELECT
        sn.notification_id::text AS notification_id,
        sn.target_role_id::text AS target_role_id,
        r.role_name AS target_role_name,
        sn.target_user_id::text AS target_user_id,
        sn.title,
        sn.message,
        sn.severity,
        sn.category,
        sn.is_read,
        sn.read_at,
        sn.created_at
      FROM system_notifications sn
      LEFT JOIN roles r ON r.role_id = sn.target_role_id
      ORDER BY sn.is_read ASC, sn.created_at DESC
      LIMIT $1
      `,
      [safeLimit]
    );

    return result.rows.map((r) => ({
      notificationId: r.notification_id,
      targetRoleId: r.target_role_id,
      targetRoleName: r.target_role_name,
      targetUserId: r.target_user_id,
      title: r.title,
      message: r.message,
      severity: r.severity,
      category: r.category,
      isRead: r.is_read,
      readAt: r.read_at ? toIso(r.read_at) : null,
      createdAt: toIso(r.created_at),
    }));
  }

  public async markNotificationRead(
    notificationId: string,
    actorUserId: string
  ): Promise<SystemNotificationItem | null> {
    return withTransaction(async (client) => {
      const updated = await client.query<{
        notification_id: string;
        target_role_id: string | null;
        target_user_id: string | null;
        title: string;
        message: string;
        severity: string;
        category: string;
        is_read: boolean;
        read_at: Date | null;
        created_at: Date;
      }>(
        `
        UPDATE system_notifications
        SET is_read = TRUE,
            read_at = COALESCE(read_at, CURRENT_TIMESTAMP)
        WHERE notification_id = $1::bigint
        RETURNING
          notification_id::text AS notification_id,
          target_role_id::text AS target_role_id,
          target_user_id::text AS target_user_id,
          title,
          message,
          severity,
          category,
          is_read,
          read_at,
          created_at
        `,
        [notificationId]
      );

      const row = updated.rows[0];
      if (!row) {
        return null;
      }

      await client.query(
        `
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
        VALUES ($1::bigint, 'NOTIFICATION_MARKED_READ', 'system_notifications', $2::bigint, $3::jsonb)
        `,
        [actorUserId, notificationId, JSON.stringify({ notificationId })]
      );

      return {
        notificationId: row.notification_id,
        targetRoleId: row.target_role_id,
        targetRoleName: null,
        targetUserId: row.target_user_id,
        title: row.title,
        message: row.message,
        severity: row.severity,
        category: row.category,
        isRead: row.is_read,
        readAt: row.read_at ? toIso(row.read_at) : null,
        createdAt: toIso(row.created_at),
      };
    });
  }

  public async listStaffDirectory(): Promise<StaffDirectoryItem[]> {
    const result = await query<{
      user_id: string;
      employee_id: string;
      full_name: string;
      email: string;
      role_name: string;
      department_id: string;
      department_name: string;
      phone: string | null;
      designation: string | null;
      qualification: string | null;
      shift_status: string;
      is_active: boolean;
      joining_date: Date | null;
    }>(`
      SELECT
        u.user_id::text AS user_id,
        u.employee_id,
        u.full_name,
        u.email,
        r.role_name,
        u.department_id::text AS department_id,
        d.department_name,
        sp.phone,
        sp.designation,
        sp.qualification,
        COALESCE(sp.shift_status, 'On Duty') AS shift_status,
        u.is_active,
        sp.joining_date
      FROM users u
      INNER JOIN roles r ON r.role_id = u.role_id
      INNER JOIN departments d ON d.department_id = u.department_id
      LEFT JOIN staff_profiles sp ON sp.user_id = u.user_id
      ORDER BY r.role_id ASC, u.full_name ASC
    `);

    return result.rows.map((r) => ({
      userId: r.user_id,
      employeeId: r.employee_id,
      fullName: r.full_name,
      email: r.email,
      roleName: r.role_name,
      departmentId: r.department_id,
      departmentName: r.department_name,
      phone: r.phone,
      designation: r.designation,
      qualification: r.qualification,
      shiftStatus: r.shift_status,
      isActive: r.is_active,
      joiningDate: r.joining_date ? toIso(r.joining_date).slice(0, 10) : null,
    }));
  }

  public async updateStaffStatus(
    targetUserId: string,
    actorUserId: string,
    updates: { isActive?: boolean; shiftStatus?: string }
  ): Promise<StaffDirectoryItem | null> {
    return withTransaction(async (client) => {
      if (updates.isActive !== undefined) {
        const res = await client.query(
          `UPDATE users SET is_active = $2 WHERE user_id = $1::bigint RETURNING user_id`,
          [targetUserId, updates.isActive]
        );
        if (res.rowCount === 0) return null;
      }

      if (updates.shiftStatus !== undefined) {
        const exists = await client.query(
          `SELECT user_id FROM users WHERE user_id = $1::bigint`,
          [targetUserId]
        );
        if (exists.rowCount === 0) return null;

        await client.query(
          `
          INSERT INTO staff_profiles (user_id, shift_status)
          VALUES ($1::bigint, $2)
          ON CONFLICT (user_id) DO UPDATE SET shift_status = EXCLUDED.shift_status
          `,
          [targetUserId, updates.shiftStatus]
        );
      }

      await client.query(
        `
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
        VALUES ($1::bigint, 'STAFF_STATUS_UPDATED', 'users', $2::bigint, $3::jsonb)
        `,
        [actorUserId, targetUserId, JSON.stringify(updates)]
      );

      const refreshed = await client.query<{
        user_id: string;
        employee_id: string;
        full_name: string;
        email: string;
        role_name: string;
        department_id: string;
        department_name: string;
        phone: string | null;
        designation: string | null;
        qualification: string | null;
        shift_status: string;
        is_active: boolean;
        joining_date: Date | null;
      }>(
        `
        SELECT
          u.user_id::text AS user_id,
          u.employee_id,
          u.full_name,
          u.email,
          r.role_name,
          u.department_id::text AS department_id,
          d.department_name,
          sp.phone,
          sp.designation,
          sp.qualification,
          COALESCE(sp.shift_status, 'On Duty') AS shift_status,
          u.is_active,
          sp.joining_date
        FROM users u
        INNER JOIN roles r ON r.role_id = u.role_id
        INNER JOIN departments d ON d.department_id = u.department_id
        LEFT JOIN staff_profiles sp ON sp.user_id = u.user_id
        WHERE u.user_id = $1::bigint
        `,
        [targetUserId]
      );

      const r = refreshed.rows[0];
      if (!r) return null;
      return {
        userId: r.user_id,
        employeeId: r.employee_id,
        fullName: r.full_name,
        email: r.email,
        roleName: r.role_name,
        departmentId: r.department_id,
        departmentName: r.department_name,
        phone: r.phone,
        designation: r.designation,
        qualification: r.qualification,
        shiftStatus: r.shift_status,
        isActive: r.is_active,
        joiningDate: r.joining_date ? toIso(r.joining_date).slice(0, 10) : null,
      };
    });
  }

  public async listDepartments(): Promise<DepartmentSummaryItem[]> {
    const result = await query<{
      department_id: string;
      department_code: string | null;
      department_name: string;
      description: string | null;
      head_user_id: string | null;
      head_name: string | null;
      staff_count: number;
      bed_count: number;
      is_active: boolean;
    }>(`
      SELECT
        d.department_id::text AS department_id,
        d.department_code,
        d.department_name,
        d.description,
        d.head_user_id::text AS head_user_id,
        h.full_name AS head_name,
        (SELECT COUNT(*)::int FROM users u WHERE u.department_id = d.department_id AND u.is_active = TRUE) AS staff_count,
        (SELECT COUNT(*)::int FROM beds b WHERE b.department_id = d.department_id) AS bed_count,
        d.is_active
      FROM departments d
      LEFT JOIN users h ON h.user_id = d.head_user_id
      ORDER BY d.department_id ASC
    `);

    return result.rows.map((r) => ({
      departmentId: r.department_id,
      departmentCode: r.department_code,
      departmentName: r.department_name,
      description: r.description,
      headUserId: r.head_user_id,
      headName: r.head_name,
      staffCount: r.staff_count,
      bedCount: r.bed_count,
      isActive: r.is_active,
    }));
  }

  public async listBeds(): Promise<HospitalBedItem[]> {
    const result = await query<{
      bed_id: string;
      ward_name: string;
      room_number: string;
      bed_number: string;
      bed_type: string;
      status: BedStatus;
      department_id: string | null;
      department_name: string | null;
      assigned_patient_id: string | null;
      assigned_patient_name: string | null;
      updated_at: Date;
    }>(`
      SELECT
        b.bed_id::text AS bed_id,
        b.ward_name,
        b.room_number,
        b.bed_number,
        b.bed_type,
        b.status,
        b.department_id::text AS department_id,
        d.department_name,
        p.patient_id::text AS assigned_patient_id,
        p.full_name AS assigned_patient_name,
        b.updated_at
      FROM beds b
      LEFT JOIN departments d ON d.department_id = b.department_id
      LEFT JOIN bed_assignments ba ON ba.bed_id = b.bed_id AND ba.released_at IS NULL
      LEFT JOIN admissions a ON a.admission_id = ba.admission_id AND a.status = 'Admitted'
      LEFT JOIN patients p ON p.patient_id = a.patient_id
      ORDER BY b.ward_name ASC, b.room_number ASC, b.bed_number ASC
    `);

    return result.rows.map((r) => ({
      bedId: r.bed_id,
      wardName: r.ward_name,
      roomNumber: r.room_number,
      bedNumber: r.bed_number,
      bedType: r.bed_type,
      status: r.status,
      departmentId: r.department_id,
      departmentName: r.department_name,
      assignedPatientId: r.assigned_patient_id,
      assignedPatientName: r.assigned_patient_name,
      updatedAt: toIso(r.updated_at),
    }));
  }

  public async updateBedStatus(
    bedId: string,
    status: BedStatus,
    actorUserId: string
  ): Promise<HospitalBedItem | null> {
    return withTransaction(async (client) => {
      const updated = await client.query<{
        bed_id: string;
        ward_name: string;
        room_number: string;
        bed_number: string;
        bed_type: string;
        status: BedStatus;
        department_id: string | null;
        updated_at: Date;
      }>(
        `
        UPDATE beds
        SET status = $2
        WHERE bed_id = $1::bigint
        RETURNING
          bed_id::text AS bed_id,
          ward_name,
          room_number,
          bed_number,
          bed_type,
          status,
          department_id::text AS department_id,
          updated_at
        `,
        [bedId, status]
      );

      const row = updated.rows[0];
      if (!row) return null;

      await client.query(
        `
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
        VALUES ($1::bigint, 'BED_STATUS_UPDATED', 'beds', $2::bigint, $3::jsonb)
        `,
        [actorUserId, bedId, JSON.stringify({ status })]
      );

      await client.query(
        `
        INSERT INTO hospital_activities (actor_user_id, department_id, activity_type, title, description, severity, entity_type, entity_id)
        VALUES ($1::bigint, $2::bigint, 'BED_STATUS_CHANGED', $3, $4, 'Normal', 'beds', $5::bigint)
        `,
        [
          actorUserId,
          row.department_id,
          `Bed ${row.ward_name} ${row.room_number}-${row.bed_number} updated`,
          `Status changed to ${status}.`,
          bedId,
        ]
      );

      return {
        bedId: row.bed_id,
        wardName: row.ward_name,
        roomNumber: row.room_number,
        bedNumber: row.bed_number,
        bedType: row.bed_type,
        status: row.status,
        departmentId: row.department_id,
        departmentName: null,
        assignedPatientId: null,
        assignedPatientName: null,
        updatedAt: toIso(row.updated_at),
      };
    });
  }
}
