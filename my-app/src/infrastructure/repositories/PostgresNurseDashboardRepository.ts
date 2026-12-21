import {
  MedicationScheduleItem,
  NurseAssignedPatientItem,
  NurseOverviewMetrics,
  NursingTaskItem,
  PatientCareUpdateItem,
} from "@/domain/entities/DashboardEntities";
import { DashboardError } from "@/domain/exceptions/DashboardError";
import {
  CreateCareUpdateInput,
  INurseDashboardRepository,
  UpdateCareUpdateInput,
} from "@/domain/repositories/INurseDashboardRepository";
import {
  CareUpdateCategory,
  CareUpdateShift,
  CareUpdateStatus,
  MedicationStatus,
  NursingTaskStatus,
} from "@/domain/value-objects/DashboardStatusPolicy";
import { query, withTransaction } from "@/infrastructure/database/dbClient";

function toIso(value: Date | string | null | undefined): string {
  if (!value) return "";
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export class PostgresNurseDashboardRepository implements INurseDashboardRepository {
  public async getOverviewMetrics(nurseId: string): Promise<NurseOverviewMetrics> {
    const result = await query<{
      assigned_patients: number;
      pending_tasks: number;
      due_medications: number;
      open_care_updates: number;
    }>(
      `
      SELECT
        (
          SELECT COUNT(DISTINCT patient_id)::int
          FROM (
            SELECT patient_id FROM nursing_tasks WHERE assigned_nurse_id = $1::bigint
            UNION
            SELECT patient_id FROM medication_schedule WHERE assigned_nurse_id = $1::bigint
            UNION
            SELECT patient_id FROM patient_care_updates WHERE nurse_id = $1::bigint
          ) scoped
        ) AS assigned_patients,
        (SELECT COUNT(*)::int FROM nursing_tasks
         WHERE assigned_nurse_id = $1::bigint AND status IN ('Pending', 'In Progress')) AS pending_tasks,
        (SELECT COUNT(*)::int FROM medication_schedule
         WHERE assigned_nurse_id = $1::bigint AND status IN ('Due', 'Scheduled')) AS due_medications,
        (SELECT COUNT(*)::int FROM patient_care_updates
         WHERE nurse_id = $1::bigint AND status = 'Open') AS open_care_updates
      `,
      [nurseId]
    );

    const r = result.rows[0];
    return {
      assignedPatients: r.assigned_patients,
      pendingTasks: r.pending_tasks,
      dueMedications: r.due_medications,
      openCareUpdates: r.open_care_updates,
    };
  }

  public async listAssignedPatients(nurseId: string): Promise<NurseAssignedPatientItem[]> {
    const result = await query<{
      patient_id: string;
      patient_number: string;
      full_name: string;
      gender: string;
      blood_group: string | null;
      allergies: string | null;
      admission_id: string | null;
      admission_reason: string | null;
      ward_name: string | null;
      room_number: string | null;
      bed_number: string | null;
      pending_task_count: number;
      due_medication_count: number;
    }>(
      `
      SELECT DISTINCT
        p.patient_id::text AS patient_id,
        p.patient_number,
        p.full_name,
        p.gender,
        p.blood_group,
        p.allergies,
        adm.admission_id::text AS admission_id,
        adm.admission_reason,
        b.ward_name,
        b.room_number,
        b.bed_number,
        (SELECT COUNT(*)::int FROM nursing_tasks nt
         WHERE nt.patient_id = p.patient_id
           AND nt.assigned_nurse_id = $1::bigint
           AND nt.status IN ('Pending', 'In Progress')) AS pending_task_count,
        (SELECT COUNT(*)::int FROM medication_schedule ms
         WHERE ms.patient_id = p.patient_id
           AND ms.assigned_nurse_id = $1::bigint
           AND ms.status IN ('Due', 'Scheduled')) AS due_medication_count
      FROM patients p
      LEFT JOIN admissions adm ON adm.patient_id = p.patient_id AND adm.status = 'Admitted'
      LEFT JOIN bed_assignments ba ON ba.admission_id = adm.admission_id AND ba.released_at IS NULL
      LEFT JOIN beds b ON b.bed_id = ba.bed_id
      WHERE p.patient_id IN (
        SELECT patient_id FROM nursing_tasks WHERE assigned_nurse_id = $1::bigint
        UNION
        SELECT patient_id FROM medication_schedule WHERE assigned_nurse_id = $1::bigint
        UNION
        SELECT patient_id FROM patient_care_updates WHERE nurse_id = $1::bigint
      )
      ORDER BY p.full_name ASC
      `,
      [nurseId]
    );

    return result.rows.map((r) => ({
      patientId: r.patient_id,
      patientNumber: r.patient_number,
      fullName: r.full_name,
      gender: r.gender,
      bloodGroup: r.blood_group,
      allergies: r.allergies,
      admissionId: r.admission_id,
      admissionReason: r.admission_reason,
      wardName: r.ward_name,
      roomNumber: r.room_number,
      bedNumber: r.bed_number,
      pendingTaskCount: r.pending_task_count,
      dueMedicationCount: r.due_medication_count,
    }));
  }

  public async listTasks(nurseId: string): Promise<NursingTaskItem[]> {
    const result = await query<{
      task_id: string;
      patient_id: string;
      patient_number: string;
      patient_name: string;
      admission_id: string | null;
      department_name: string | null;
      task_title: string;
      task_category: string;
      description: string | null;
      priority: string;
      status: NursingTaskStatus;
      due_at: Date;
      completed_at: Date | null;
      updated_at: Date;
    }>(
      `
      SELECT
        nt.task_id::text AS task_id,
        nt.patient_id::text AS patient_id,
        p.patient_number,
        p.full_name AS patient_name,
        nt.admission_id::text AS admission_id,
        d.department_name,
        nt.task_title,
        nt.task_category,
        nt.description,
        nt.priority,
        nt.status,
        nt.due_at,
        nt.completed_at,
        nt.updated_at
      FROM nursing_tasks nt
      INNER JOIN patients p ON p.patient_id = nt.patient_id
      LEFT JOIN departments d ON d.department_id = nt.department_id
      WHERE nt.assigned_nurse_id = $1::bigint
      ORDER BY nt.due_at ASC
      `,
      [nurseId]
    );

    return result.rows.map((r) => ({
      taskId: r.task_id,
      patientId: r.patient_id,
      patientNumber: r.patient_number,
      patientName: r.patient_name,
      admissionId: r.admission_id,
      departmentName: r.department_name,
      taskTitle: r.task_title,
      taskCategory: r.task_category,
      description: r.description,
      priority: r.priority,
      status: r.status,
      dueAt: toIso(r.due_at),
      completedAt: r.completed_at ? toIso(r.completed_at) : null,
      updatedAt: toIso(r.updated_at),
    }));
  }

  public async updateTaskStatus(
    taskId: string,
    nurseId: string,
    status: NursingTaskStatus
  ): Promise<NursingTaskItem | null> {
    return withTransaction(async (client) => {
      const updated = await client.query<{
        task_id: string;
        patient_id: string;
        admission_id: string | null;
        department_id: string | null;
        task_title: string;
        task_category: string;
        description: string | null;
        priority: string;
        status: NursingTaskStatus;
        due_at: Date;
        completed_at: Date | null;
        updated_at: Date;
      }>(
        `
        UPDATE nursing_tasks
        SET status = $3::text,
            completed_at = CASE WHEN $3::text = 'Completed' THEN CURRENT_TIMESTAMP ELSE NULL END
        WHERE task_id = $1::bigint
          AND assigned_nurse_id = $2::bigint
        RETURNING
          task_id::text AS task_id,
          patient_id::text AS patient_id,
          admission_id::text AS admission_id,
          department_id::text AS department_id,
          task_title,
          task_category,
          description,
          priority,
          status,
          due_at,
          completed_at,
          updated_at
        `,
        [taskId, nurseId, status]
      );

      const row = updated.rows[0];
      if (!row) return null;

      await client.query(
        `
        INSERT INTO hospital_activities (actor_user_id, department_id, activity_type, title, description, severity, entity_type, entity_id)
        VALUES ($1::bigint, $2::bigint, 'NURSING_TASK_UPDATED', $3, $4, 'Normal', 'nursing_tasks', $5::bigint)
        `,
        [
          nurseId,
          row.department_id,
          `Nursing task "${row.task_title}" updated`,
          `Task status updated to ${status}.`,
          taskId,
        ]
      );

      const patientMeta = await client.query<{
        patient_number: string;
        full_name: string;
      }>(`SELECT patient_number, full_name FROM patients WHERE patient_id = $1::bigint`, [
        row.patient_id,
      ]);

      return {
        taskId: row.task_id,
        patientId: row.patient_id,
        patientNumber: patientMeta.rows[0]?.patient_number ?? "",
        patientName: patientMeta.rows[0]?.full_name ?? "",
        admissionId: row.admission_id,
        departmentName: null,
        taskTitle: row.task_title,
        taskCategory: row.task_category,
        description: row.description,
        priority: row.priority,
        status: row.status,
        dueAt: toIso(row.due_at),
        completedAt: row.completed_at ? toIso(row.completed_at) : null,
        updatedAt: toIso(row.updated_at),
      };
    });
  }

  public async listMedications(nurseId: string): Promise<MedicationScheduleItem[]> {
    const result = await query<{
      schedule_id: string;
      patient_id: string;
      patient_number: string;
      patient_name: string;
      prescribed_by_name: string | null;
      medication_name: string;
      dosage: string;
      route: string;
      frequency: string;
      scheduled_at: Date;
      administered_at: Date | null;
      status: MedicationStatus;
      notes: string | null;
    }>(
      `
      SELECT
        ms.schedule_id::text AS schedule_id,
        ms.patient_id::text AS patient_id,
        p.patient_number,
        p.full_name AS patient_name,
        doc.full_name AS prescribed_by_name,
        ms.medication_name,
        ms.dosage,
        ms.route,
        ms.frequency,
        ms.scheduled_at,
        ms.administered_at,
        ms.status,
        ms.notes
      FROM medication_schedule ms
      INNER JOIN patients p ON p.patient_id = ms.patient_id
      LEFT JOIN users doc ON doc.user_id = ms.prescribed_by
      WHERE ms.assigned_nurse_id = $1::bigint
      ORDER BY ms.scheduled_at ASC
      `,
      [nurseId]
    );

    return result.rows.map((r) => ({
      scheduleId: r.schedule_id,
      patientId: r.patient_id,
      patientNumber: r.patient_number,
      patientName: r.patient_name,
      prescribedByName: r.prescribed_by_name,
      medicationName: r.medication_name,
      dosage: r.dosage,
      route: r.route,
      frequency: r.frequency,
      scheduledAt: toIso(r.scheduled_at),
      administeredAt: r.administered_at ? toIso(r.administered_at) : null,
      status: r.status,
      notes: r.notes,
    }));
  }

  public async updateMedicationStatus(
    scheduleId: string,
    nurseId: string,
    status: MedicationStatus,
    notes?: string | null
  ): Promise<MedicationScheduleItem | null> {
    return withTransaction(async (client) => {
      const updated = await client.query<{
        schedule_id: string;
        patient_id: string;
        medication_name: string;
        dosage: string;
        route: string;
        frequency: string;
        scheduled_at: Date;
        administered_at: Date | null;
        status: MedicationStatus;
        notes: string | null;
      }>(
        `
        UPDATE medication_schedule
        SET status = $3::text,
            notes = COALESCE($4::text, notes),
            administered_at = CASE WHEN $3::text = 'Administered' THEN CURRENT_TIMESTAMP ELSE administered_at END,
            administered_by = CASE WHEN $3::text = 'Administered' THEN $2::bigint ELSE administered_by END
        WHERE schedule_id = $1::bigint
          AND assigned_nurse_id = $2::bigint
        RETURNING
          schedule_id::text AS schedule_id,
          patient_id::text AS patient_id,
          medication_name,
          dosage,
          route,
          frequency,
          scheduled_at,
          administered_at,
          status,
          notes
        `,
        [scheduleId, nurseId, status, notes ?? null]
      );

      const row = updated.rows[0];
      if (!row) return null;

      await client.query(
        `
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
        VALUES ($1::bigint, 'MEDICATION_STATUS_UPDATED', 'medication_schedule', $2::bigint, $3::jsonb)
        `,
        [nurseId, scheduleId, JSON.stringify({ status, medicationName: row.medication_name })]
      );

      const patientMeta = await client.query<{
        patient_number: string;
        full_name: string;
      }>(`SELECT patient_number, full_name FROM patients WHERE patient_id = $1::bigint`, [
        row.patient_id,
      ]);

      return {
        scheduleId: row.schedule_id,
        patientId: row.patient_id,
        patientNumber: patientMeta.rows[0]?.patient_number ?? "",
        patientName: patientMeta.rows[0]?.full_name ?? "",
        prescribedByName: null,
        medicationName: row.medication_name,
        dosage: row.dosage,
        route: row.route,
        frequency: row.frequency,
        scheduledAt: toIso(row.scheduled_at),
        administeredAt: row.administered_at ? toIso(row.administered_at) : null,
        status: row.status,
        notes: row.notes,
      };
    });
  }

  public async listCareUpdates(nurseId: string): Promise<PatientCareUpdateItem[]> {
    const result = await query<{
      care_update_id: string;
      patient_id: string;
      patient_number: string;
      patient_name: string;
      admission_id: string | null;
      nurse_id: string;
      nurse_name: string;
      shift: CareUpdateShift;
      care_category: CareUpdateCategory;
      summary: string;
      follow_up_needed: boolean;
      status: CareUpdateStatus;
      created_at: Date;
      updated_at: Date;
    }>(
      `
      SELECT
        pcu.care_update_id::text AS care_update_id,
        pcu.patient_id::text AS patient_id,
        p.patient_number,
        p.full_name AS patient_name,
        pcu.admission_id::text AS admission_id,
        pcu.nurse_id::text AS nurse_id,
        u.full_name AS nurse_name,
        pcu.shift,
        pcu.care_category,
        pcu.summary,
        pcu.follow_up_needed,
        pcu.status,
        pcu.created_at,
        pcu.updated_at
      FROM patient_care_updates pcu
      INNER JOIN patients p ON p.patient_id = pcu.patient_id
      INNER JOIN users u ON u.user_id = pcu.nurse_id
      WHERE pcu.nurse_id = $1::bigint
      ORDER BY pcu.created_at DESC
      `,
      [nurseId]
    );

    return result.rows.map((r) => ({
      careUpdateId: r.care_update_id,
      patientId: r.patient_id,
      patientNumber: r.patient_number,
      patientName: r.patient_name,
      admissionId: r.admission_id,
      nurseId: r.nurse_id,
      nurseName: r.nurse_name,
      shift: r.shift,
      careCategory: r.care_category,
      summary: r.summary,
      followUpNeeded: r.follow_up_needed,
      status: r.status,
      createdAt: toIso(r.created_at),
      updatedAt: toIso(r.updated_at),
    }));
  }

  public async createCareUpdate(
    input: CreateCareUpdateInput
  ): Promise<PatientCareUpdateItem> {
    return withTransaction(async (client) => {
      const assignedCheck = await client.query(
        `
        SELECT 1 FROM nursing_tasks WHERE assigned_nurse_id = $1::bigint AND patient_id = $2::bigint
        UNION ALL
        SELECT 1 FROM medication_schedule WHERE assigned_nurse_id = $1::bigint AND patient_id = $2::bigint
        UNION ALL
        SELECT 1 FROM patient_care_updates WHERE nurse_id = $1::bigint AND patient_id = $2::bigint
        LIMIT 1
        `,
        [input.nurseId, input.patientId]
      );

      if (assignedCheck.rowCount === 0) {
        throw new DashboardError(
          "Patient is not assigned to this nurse.",
          403,
          "FORBIDDEN"
        );
      }

      const inserted = await client.query<{
        care_update_id: string;
        patient_id: string;
        admission_id: string | null;
        nurse_id: string;
        shift: CareUpdateShift;
        care_category: CareUpdateCategory;
        summary: string;
        follow_up_needed: boolean;
        status: CareUpdateStatus;
        created_at: Date;
        updated_at: Date;
      }>(
        `
        INSERT INTO patient_care_updates (
          patient_id, admission_id, nurse_id, shift, care_category, summary, follow_up_needed
        )
        VALUES ($1::bigint, $2::bigint, $3::bigint, $4, $5, $6, $7)
        RETURNING
          care_update_id::text AS care_update_id,
          patient_id::text AS patient_id,
          admission_id::text AS admission_id,
          nurse_id::text AS nurse_id,
          shift,
          care_category,
          summary,
          follow_up_needed,
          status,
          created_at,
          updated_at
        `,
        [
          input.patientId,
          input.admissionId ?? null,
          input.nurseId,
          input.shift,
          input.careCategory,
          input.summary,
          input.followUpNeeded,
        ]
      );

      const row = inserted.rows[0];
      const meta = await client.query<{
        patient_number: string;
        patient_name: string;
        nurse_name: string;
      }>(
        `
        SELECT p.patient_number, p.full_name AS patient_name, u.full_name AS nurse_name
        FROM patients p, users u
        WHERE p.patient_id = $1::bigint AND u.user_id = $2::bigint
        `,
        [row.patient_id, row.nurse_id]
      );

      return {
        careUpdateId: row.care_update_id,
        patientId: row.patient_id,
        patientNumber: meta.rows[0]?.patient_number ?? "",
        patientName: meta.rows[0]?.patient_name ?? "",
        admissionId: row.admission_id,
        nurseId: row.nurse_id,
        nurseName: meta.rows[0]?.nurse_name ?? "",
        shift: row.shift,
        careCategory: row.care_category,
        summary: row.summary,
        followUpNeeded: row.follow_up_needed,
        status: row.status,
        createdAt: toIso(row.created_at),
        updatedAt: toIso(row.updated_at),
      };
    });
  }

  public async updateCareUpdate(
    input: UpdateCareUpdateInput
  ): Promise<PatientCareUpdateItem | null> {
    const updated = await query<{
      care_update_id: string;
      patient_id: string;
      admission_id: string | null;
      nurse_id: string;
      shift: CareUpdateShift;
      care_category: CareUpdateCategory;
      summary: string;
      follow_up_needed: boolean;
      status: CareUpdateStatus;
      created_at: Date;
      updated_at: Date;
    }>(
      `
      UPDATE patient_care_updates
      SET status = COALESCE($3, status),
          summary = COALESCE($4, summary),
          follow_up_needed = COALESCE($5, follow_up_needed)
      WHERE care_update_id = $1::bigint
        AND nurse_id = $2::bigint
      RETURNING
        care_update_id::text AS care_update_id,
        patient_id::text AS patient_id,
        admission_id::text AS admission_id,
        nurse_id::text AS nurse_id,
        shift,
        care_category,
        summary,
        follow_up_needed,
        status,
        created_at,
        updated_at
      `,
      [
        input.careUpdateId,
        input.nurseId,
        input.status ?? null,
        input.summary ?? null,
        input.followUpNeeded ?? null,
      ]
    );

    const row = updated.rows[0];
    if (!row) return null;

    const meta = await query<{
      patient_number: string;
      patient_name: string;
      nurse_name: string;
    }>(
      `
      SELECT p.patient_number, p.full_name AS patient_name, u.full_name AS nurse_name
      FROM patients p, users u
      WHERE p.patient_id = $1::bigint AND u.user_id = $2::bigint
      `,
      [row.patient_id, row.nurse_id]
    );

    return {
      careUpdateId: row.care_update_id,
      patientId: row.patient_id,
      patientNumber: meta.rows[0]?.patient_number ?? "",
      patientName: meta.rows[0]?.patient_name ?? "",
      admissionId: row.admission_id,
      nurseId: row.nurse_id,
      nurseName: meta.rows[0]?.nurse_name ?? "",
      shift: row.shift,
      careCategory: row.care_category,
      summary: row.summary,
      followUpNeeded: row.follow_up_needed,
      status: row.status,
      createdAt: toIso(row.created_at),
      updatedAt: toIso(row.updated_at),
    };
  }
}
