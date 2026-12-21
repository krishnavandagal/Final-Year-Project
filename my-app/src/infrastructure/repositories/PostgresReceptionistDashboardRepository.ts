import {
  PatientCheckinItem,
  PatientRegistrationItem,
  ReceptionistAppointmentItem,
  ReceptionistOverviewMetrics,
  RegistrationTaskItem,
} from "@/domain/entities/DashboardEntities";
import {
  CreateCheckinInput,
  CreatePatientRegistrationInput,
  CreateReceptionistAppointmentInput,
  CreateRegistrationTaskInput,
  IReceptionistDashboardRepository,
} from "@/domain/repositories/IReceptionistDashboardRepository";
import {
  AppointmentStatus,
  AppointmentVisitType,
  QueuePriority,
  QueueStatus,
  RegistrationTaskPriority,
  RegistrationTaskStatus,
  RegistrationTaskType,
} from "@/domain/value-objects/DashboardStatusPolicy";
import { query, withTransaction } from "@/infrastructure/database/dbClient";

function toIso(value: Date | string | null | undefined): string {
  if (!value) return "";
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export class PostgresReceptionistDashboardRepository
  implements IReceptionistDashboardRepository
{
  public async getOverviewMetrics(): Promise<ReceptionistOverviewMetrics> {
    const result = await query<{
      waiting_queue_count: number;
      in_consultation_count: number;
      today_appointments: number;
      total_registered_patients: number;
      pending_tasks: number;
    }>(`
      SELECT
        (SELECT COUNT(*)::int FROM patient_checkins WHERE queue_status = 'Waiting') AS waiting_queue_count,
        (SELECT COUNT(*)::int FROM patient_checkins WHERE queue_status = 'In Consultation') AS in_consultation_count,
        (SELECT COUNT(*)::int FROM appointments WHERE status IN ('Scheduled', 'Checked-In', 'In Progress')) AS today_appointments,
        (SELECT COUNT(*)::int FROM patients) AS total_registered_patients,
        (SELECT COUNT(*)::int FROM registration_tasks WHERE status IN ('Pending', 'In Progress')) AS pending_tasks
    `);

    const r = result.rows[0];
    return {
      waitingQueueCount: r.waiting_queue_count,
      inConsultationCount: r.in_consultation_count,
      todayAppointments: r.today_appointments,
      totalRegisteredPatients: r.total_registered_patients,
      pendingTasks: r.pending_tasks,
    };
  }

  public async listAppointments(): Promise<ReceptionistAppointmentItem[]> {
    const result = await query<{
      appointment_id: string;
      appointment_code: string;
      patient_id: string;
      patient_number: string;
      patient_name: string;
      doctor_id: string;
      doctor_name: string;
      department_id: string;
      department_name: string;
      scheduled_start: Date;
      scheduled_end: Date | null;
      visit_type: AppointmentVisitType;
      reason: string;
      status: AppointmentStatus;
      notes: string | null;
    }>(`
      SELECT
        a.appointment_id::text AS appointment_id,
        a.appointment_code,
        a.patient_id::text AS patient_id,
        p.patient_number,
        p.full_name AS patient_name,
        a.doctor_id::text AS doctor_id,
        doc.full_name AS doctor_name,
        a.department_id::text AS department_id,
        d.department_name,
        a.scheduled_start,
        a.scheduled_end,
        a.visit_type,
        a.reason,
        a.status,
        a.notes
      FROM appointments a
      INNER JOIN patients p ON p.patient_id = a.patient_id
      INNER JOIN users doc ON doc.user_id = a.doctor_id
      INNER JOIN departments d ON d.department_id = a.department_id
      ORDER BY a.scheduled_start ASC
    `);

    return result.rows.map((r) => ({
      appointmentId: r.appointment_id,
      appointmentCode: r.appointment_code,
      patientId: r.patient_id,
      patientNumber: r.patient_number,
      patientName: r.patient_name,
      doctorId: r.doctor_id,
      doctorName: r.doctor_name,
      departmentId: r.department_id,
      departmentName: r.department_name,
      scheduledStart: toIso(r.scheduled_start),
      scheduledEnd: r.scheduled_end ? toIso(r.scheduled_end) : null,
      visitType: r.visit_type,
      reason: r.reason,
      status: r.status,
      notes: r.notes,
    }));
  }

  public async createAppointment(
    input: CreateReceptionistAppointmentInput
  ): Promise<ReceptionistAppointmentItem> {
    return withTransaction(async (client) => {
      const code = `APT-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;
      const inserted = await client.query<{
        appointment_id: string;
        appointment_code: string;
        scheduled_start: Date;
        scheduled_end: Date | null;
        visit_type: AppointmentVisitType;
        reason: string;
        status: AppointmentStatus;
        notes: string | null;
      }>(
        `
        INSERT INTO appointments (
          appointment_code, patient_id, doctor_id, department_id,
          scheduled_start, scheduled_end, visit_type, reason, status, created_by
        )
        VALUES ($1, $2::bigint, $3::bigint, $4::bigint, $5::timestamptz, $6::timestamptz, $7, $8, 'Scheduled', $9::bigint)
        RETURNING
          appointment_id::text AS appointment_id,
          appointment_code,
          scheduled_start,
          scheduled_end,
          visit_type,
          reason,
          status,
          notes
        `,
        [
          code,
          input.patientId,
          input.doctorId,
          input.departmentId,
          input.scheduledStart,
          input.scheduledEnd ?? null,
          input.visitType,
          input.reason,
          input.createdBy,
        ]
      );

      const row = inserted.rows[0];
      await client.query(
        `
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
        VALUES ($1::bigint, 'APPOINTMENT_CREATED', 'appointments', $2::bigint, $3::jsonb)
        `,
        [input.createdBy, row.appointment_id, JSON.stringify({ appointmentCode: row.appointment_code })]
      );

      const meta = await client.query<{
        patient_number: string;
        patient_name: string;
        doctor_name: string;
        department_name: string;
      }>(
        `
        SELECT p.patient_number, p.full_name AS patient_name, doc.full_name AS doctor_name, d.department_name
        FROM patients p, users doc, departments d
        WHERE p.patient_id = $1::bigint AND doc.user_id = $2::bigint AND d.department_id = $3::bigint
        `,
        [input.patientId, input.doctorId, input.departmentId]
      );

      return {
        appointmentId: row.appointment_id,
        appointmentCode: row.appointment_code,
        patientId: input.patientId,
        patientNumber: meta.rows[0]?.patient_number ?? "",
        patientName: meta.rows[0]?.patient_name ?? "",
        doctorId: input.doctorId,
        doctorName: meta.rows[0]?.doctor_name ?? "",
        departmentId: input.departmentId,
        departmentName: meta.rows[0]?.department_name ?? "",
        scheduledStart: toIso(row.scheduled_start),
        scheduledEnd: row.scheduled_end ? toIso(row.scheduled_end) : null,
        visitType: row.visit_type,
        reason: row.reason,
        status: row.status,
        notes: row.notes,
      };
    });
  }

  public async updateAppointmentStatus(
    appointmentId: string,
    status: AppointmentStatus,
    actorUserId: string
  ): Promise<ReceptionistAppointmentItem | null> {
    return withTransaction(async (client) => {
      const updated = await client.query<{
        appointment_id: string;
        appointment_code: string;
        patient_id: string;
        doctor_id: string;
        department_id: string;
        scheduled_start: Date;
        scheduled_end: Date | null;
        visit_type: AppointmentVisitType;
        reason: string;
        status: AppointmentStatus;
        notes: string | null;
      }>(
        `
        UPDATE appointments
        SET status = $2
        WHERE appointment_id = $1::bigint
        RETURNING
          appointment_id::text AS appointment_id,
          appointment_code,
          patient_id::text AS patient_id,
          doctor_id::text AS doctor_id,
          department_id::text AS department_id,
          scheduled_start,
          scheduled_end,
          visit_type,
          reason,
          status,
          notes
        `,
        [appointmentId, status]
      );

      const row = updated.rows[0];
      if (!row) return null;

      await client.query(
        `
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
        VALUES ($1::bigint, 'APPOINTMENT_STATUS_UPDATED', 'appointments', $2::bigint, $3::jsonb)
        `,
        [actorUserId, appointmentId, JSON.stringify({ status })]
      );

      return {
        appointmentId: row.appointment_id,
        appointmentCode: row.appointment_code,
        patientId: row.patient_id,
        patientNumber: "",
        patientName: "",
        doctorId: row.doctor_id,
        doctorName: "",
        departmentId: row.department_id,
        departmentName: "",
        scheduledStart: toIso(row.scheduled_start),
        scheduledEnd: row.scheduled_end ? toIso(row.scheduled_end) : null,
        visitType: row.visit_type,
        reason: row.reason,
        status: row.status,
        notes: row.notes,
      };
    });
  }

  public async listQueue(): Promise<PatientCheckinItem[]> {
    const result = await query<{
      checkin_id: string;
      queue_token: string;
      patient_id: string;
      patient_number: string;
      patient_name: string;
      appointment_id: string | null;
      department_id: string;
      department_name: string;
      assigned_doctor_id: string | null;
      assigned_doctor_name: string | null;
      visit_reason: string;
      priority: QueuePriority;
      queue_status: QueueStatus;
      checked_in_at: Date;
      called_at: Date | null;
      completed_at: Date | null;
    }>(`
      SELECT
        pc.checkin_id::text AS checkin_id,
        pc.queue_token,
        pc.patient_id::text AS patient_id,
        p.patient_number,
        p.full_name AS patient_name,
        pc.appointment_id::text AS appointment_id,
        pc.department_id::text AS department_id,
        d.department_name,
        pc.assigned_doctor_id::text AS assigned_doctor_id,
        doc.full_name AS assigned_doctor_name,
        pc.visit_reason,
        pc.priority,
        pc.queue_status,
        pc.checked_in_at,
        pc.called_at,
        pc.completed_at
      FROM patient_checkins pc
      INNER JOIN patients p ON p.patient_id = pc.patient_id
      INNER JOIN departments d ON d.department_id = pc.department_id
      LEFT JOIN users doc ON doc.user_id = pc.assigned_doctor_id
      ORDER BY
        CASE pc.priority
          WHEN 'Emergency' THEN 1
          WHEN 'Urgent' THEN 2
          ELSE 3
        END,
        pc.checked_in_at ASC
    `);

    return result.rows.map((r) => ({
      checkinId: r.checkin_id,
      queueToken: r.queue_token,
      patientId: r.patient_id,
      patientNumber: r.patient_number,
      patientName: r.patient_name,
      appointmentId: r.appointment_id,
      departmentId: r.department_id,
      departmentName: r.department_name,
      assignedDoctorId: r.assigned_doctor_id,
      assignedDoctorName: r.assigned_doctor_name,
      visitReason: r.visit_reason,
      priority: r.priority,
      queueStatus: r.queue_status,
      checkedInAt: toIso(r.checked_in_at),
      calledAt: r.called_at ? toIso(r.called_at) : null,
      completedAt: r.completed_at ? toIso(r.completed_at) : null,
    }));
  }

  public async createCheckin(input: CreateCheckinInput): Promise<PatientCheckinItem> {
    return withTransaction(async (client) => {
      const tokenNumber = `Q-${Math.floor(200 + Math.random() * 799)}`;
      const inserted = await client.query<{
        checkin_id: string;
        queue_token: string;
        checked_in_at: Date;
      }>(
        `
        INSERT INTO patient_checkins (
          queue_token, patient_id, appointment_id, department_id,
          assigned_doctor_id, checked_in_by, visit_reason, priority, queue_status
        )
        VALUES ($1, $2::bigint, $3::bigint, $4::bigint, $5::bigint, $6::bigint, $7, $8, 'Waiting')
        RETURNING
          checkin_id::text AS checkin_id,
          queue_token,
          checked_in_at
        `,
        [
          tokenNumber,
          input.patientId,
          input.appointmentId ?? null,
          input.departmentId,
          input.assignedDoctorId ?? null,
          input.checkedInBy,
          input.visitReason,
          input.priority,
        ]
      );

      if (input.appointmentId) {
        await client.query(
          `UPDATE appointments SET status = 'Checked-In' WHERE appointment_id = $1::bigint`,
          [input.appointmentId]
        );
      }

      const row = inserted.rows[0];
      const meta = await client.query<{
        patient_number: string;
        patient_name: string;
        department_name: string;
      }>(
        `
        SELECT p.patient_number, p.full_name AS patient_name, d.department_name
        FROM patients p, departments d
        WHERE p.patient_id = $1::bigint AND d.department_id = $2::bigint
        `,
        [input.patientId, input.departmentId]
      );

      return {
        checkinId: row.checkin_id,
        queueToken: row.queue_token,
        patientId: input.patientId,
        patientNumber: meta.rows[0]?.patient_number ?? "",
        patientName: meta.rows[0]?.patient_name ?? "",
        appointmentId: input.appointmentId ?? null,
        departmentId: input.departmentId,
        departmentName: meta.rows[0]?.department_name ?? "",
        assignedDoctorId: input.assignedDoctorId ?? null,
        assignedDoctorName: null,
        visitReason: input.visitReason,
        priority: input.priority,
        queueStatus: "Waiting",
        checkedInAt: toIso(row.checked_in_at),
        calledAt: null,
        completedAt: null,
      };
    });
  }

  public async updateQueueStatus(
    checkinId: string,
    queueStatus: QueueStatus,
    actorUserId: string
  ): Promise<PatientCheckinItem | null> {
    return withTransaction(async (client) => {
      const updated = await client.query<{
        checkin_id: string;
        queue_token: string;
        patient_id: string;
        appointment_id: string | null;
        department_id: string;
        assigned_doctor_id: string | null;
        visit_reason: string;
        priority: QueuePriority;
        queue_status: QueueStatus;
        checked_in_at: Date;
        called_at: Date | null;
        completed_at: Date | null;
      }>(
        `
        UPDATE patient_checkins
        SET queue_status = $2::text,
            called_at = CASE WHEN $2::text = 'In Consultation' AND called_at IS NULL THEN CURRENT_TIMESTAMP ELSE called_at END,
            completed_at = CASE WHEN $2::text IN ('Completed', 'Cancelled', 'No Show') THEN CURRENT_TIMESTAMP ELSE completed_at END
        WHERE checkin_id = $1::bigint
        RETURNING
          checkin_id::text AS checkin_id,
          queue_token,
          patient_id::text AS patient_id,
          appointment_id::text AS appointment_id,
          department_id::text AS department_id,
          assigned_doctor_id::text AS assigned_doctor_id,
          visit_reason,
          priority,
          queue_status,
          checked_in_at,
          called_at,
          completed_at
        `,
        [checkinId, queueStatus]
      );

      const row = updated.rows[0];
      if (!row) return null;

      await client.query(
        `
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
        VALUES ($1::bigint, 'QUEUE_STATUS_UPDATED', 'patient_checkins', $2::bigint, $3::jsonb)
        `,
        [actorUserId, checkinId, JSON.stringify({ queueStatus })]
      );

      return {
        checkinId: row.checkin_id,
        queueToken: row.queue_token,
        patientId: row.patient_id,
        patientNumber: "",
        patientName: "",
        appointmentId: row.appointment_id,
        departmentId: row.department_id,
        departmentName: "",
        assignedDoctorId: row.assigned_doctor_id,
        assignedDoctorName: null,
        visitReason: row.visit_reason,
        priority: row.priority,
        queueStatus: row.queue_status,
        checkedInAt: toIso(row.checked_in_at),
        calledAt: row.called_at ? toIso(row.called_at) : null,
        completedAt: row.completed_at ? toIso(row.completed_at) : null,
      };
    });
  }

  public async listRegistrations(): Promise<PatientRegistrationItem[]> {
    const result = await query<{
      patient_id: string;
      patient_number: string;
      full_name: string;
      date_of_birth: Date;
      gender: string;
      phone: string | null;
      email: string | null;
      address: string | null;
      blood_group: string | null;
      allergies: string | null;
      created_at: Date;
    }>(`
      SELECT
        patient_id::text AS patient_id,
        patient_number,
        full_name,
        date_of_birth,
        gender,
        phone,
        email,
        address,
        blood_group,
        allergies,
        created_at
      FROM patients
      ORDER BY created_at DESC
    `);

    return result.rows.map((r) => ({
      patientId: r.patient_id,
      patientNumber: r.patient_number,
      fullName: r.full_name,
      dateOfBirth: toIso(r.date_of_birth).slice(0, 10),
      gender: r.gender,
      phone: r.phone,
      email: r.email,
      address: r.address,
      bloodGroup: r.blood_group,
      allergies: r.allergies,
      createdAt: toIso(r.created_at),
    }));
  }

  public async registerPatient(
    input: CreatePatientRegistrationInput
  ): Promise<PatientRegistrationItem> {
    return withTransaction(async (client) => {
      const patientNumber = `PT-${Date.now().toString().slice(-6)}`;
      const inserted = await client.query<{
        patient_id: string;
        patient_number: string;
        full_name: string;
        date_of_birth: Date;
        gender: string;
        phone: string | null;
        email: string | null;
        address: string | null;
        blood_group: string | null;
        allergies: string | null;
        created_at: Date;
      }>(
        `
        INSERT INTO patients (
          patient_number, full_name, date_of_birth, gender,
          phone, email, address, blood_group, allergies
        )
        VALUES ($1, $2, $3::date, $4, $5, $6, $7, $8, $9)
        RETURNING
          patient_id::text AS patient_id,
          patient_number,
          full_name,
          date_of_birth,
          gender,
          phone,
          email,
          address,
          blood_group,
          allergies,
          created_at
        `,
        [
          patientNumber,
          input.fullName,
          input.dateOfBirth,
          input.gender,
          input.phone ?? null,
          input.email ?? null,
          input.address ?? null,
          input.bloodGroup ?? null,
          input.allergies ?? null,
        ]
      );

      const row = inserted.rows[0];
      await client.query(
        `
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
        VALUES ($1::bigint, 'PATIENT_REGISTERED', 'patients', $2::bigint, $3::jsonb)
        `,
        [input.registeredBy, row.patient_id, JSON.stringify({ patientNumber: row.patient_number })]
      );

      await client.query(
        `
        INSERT INTO hospital_activities (actor_user_id, activity_type, title, description, severity, entity_type, entity_id)
        VALUES ($1::bigint, 'PATIENT_REGISTERED', $2, $3, 'Normal', 'patients', $4::bigint)
        `,
        [
          input.registeredBy,
          `New patient registered (${row.patient_number})`,
          `Registered patient ${row.full_name}.`,
          row.patient_id,
        ]
      );

      return {
        patientId: row.patient_id,
        patientNumber: row.patient_number,
        fullName: row.full_name,
        dateOfBirth: toIso(row.date_of_birth).slice(0, 10),
        gender: row.gender,
        phone: row.phone,
        email: row.email,
        address: row.address,
        bloodGroup: row.blood_group,
        allergies: row.allergies,
        createdAt: toIso(row.created_at),
      };
    });
  }

  public async listTasks(): Promise<RegistrationTaskItem[]> {
    const result = await query<{
      task_id: string;
      patient_id: string | null;
      patient_number: string | null;
      patient_name: string | null;
      assigned_to: string;
      assigned_to_name: string;
      task_title: string;
      task_type: RegistrationTaskType;
      description: string | null;
      priority: RegistrationTaskPriority;
      status: RegistrationTaskStatus;
      due_at: Date | null;
      completed_at: Date | null;
      created_at: Date;
    }>(`
      SELECT
        rt.task_id::text AS task_id,
        rt.patient_id::text AS patient_id,
        p.patient_number,
        p.full_name AS patient_name,
        rt.assigned_to::text AS assigned_to,
        u.full_name AS assigned_to_name,
        rt.task_title,
        rt.task_type,
        rt.description,
        rt.priority,
        rt.status,
        rt.due_at,
        rt.completed_at,
        rt.created_at
      FROM registration_tasks rt
      LEFT JOIN patients p ON p.patient_id = rt.patient_id
      INNER JOIN users u ON u.user_id = rt.assigned_to
      ORDER BY rt.created_at DESC
    `);

    return result.rows.map((r) => ({
      taskId: r.task_id,
      patientId: r.patient_id,
      patientNumber: r.patient_number,
      patientName: r.patient_name,
      assignedTo: r.assigned_to,
      assignedToName: r.assigned_to_name,
      taskTitle: r.task_title,
      taskType: r.task_type,
      description: r.description,
      priority: r.priority,
      status: r.status,
      dueAt: r.due_at ? toIso(r.due_at) : null,
      completedAt: r.completed_at ? toIso(r.completed_at) : null,
      createdAt: toIso(r.created_at),
    }));
  }

  public async createTask(input: CreateRegistrationTaskInput): Promise<RegistrationTaskItem> {
    const inserted = await query<{
      task_id: string;
      patient_id: string | null;
      assigned_to: string;
      task_title: string;
      task_type: RegistrationTaskType;
      description: string | null;
      priority: RegistrationTaskPriority;
      status: RegistrationTaskStatus;
      due_at: Date | null;
      completed_at: Date | null;
      created_at: Date;
    }>(
      `
      INSERT INTO registration_tasks (
        patient_id, assigned_to, task_title, task_type, description, priority, due_at
      )
      VALUES ($1::bigint, $2::bigint, $3, $4, $5, $6, $7::timestamptz)
      RETURNING
        task_id::text AS task_id,
        patient_id::text AS patient_id,
        assigned_to::text AS assigned_to,
        task_title,
        task_type,
        description,
        priority,
        status,
        due_at,
        completed_at,
        created_at
      `,
      [
        input.patientId ?? null,
        input.assignedTo,
        input.taskTitle,
        input.taskType,
        input.description ?? null,
        input.priority,
        input.dueAt ?? null,
      ]
    );

    const r = inserted.rows[0];
    return {
      taskId: r.task_id,
      patientId: r.patient_id,
      patientNumber: null,
      patientName: null,
      assignedTo: r.assigned_to,
      assignedToName: "",
      taskTitle: r.task_title,
      taskType: r.task_type,
      description: r.description,
      priority: r.priority,
      status: r.status,
      dueAt: r.due_at ? toIso(r.due_at) : null,
      completedAt: r.completed_at ? toIso(r.completed_at) : null,
      createdAt: toIso(r.created_at),
    };
  }

  public async updateTaskStatus(
    taskId: string,
    status: RegistrationTaskStatus,
    actorUserId: string
  ): Promise<RegistrationTaskItem | null> {
    return withTransaction(async (client) => {
      const updated = await client.query<{
        task_id: string;
        patient_id: string | null;
        assigned_to: string;
        task_title: string;
        task_type: RegistrationTaskType;
        description: string | null;
        priority: RegistrationTaskPriority;
        status: RegistrationTaskStatus;
        due_at: Date | null;
        completed_at: Date | null;
        created_at: Date;
      }>(
        `
        UPDATE registration_tasks
        SET status = $2::text,
            completed_at = CASE WHEN $2::text = 'Completed' THEN CURRENT_TIMESTAMP ELSE NULL END
        WHERE task_id = $1::bigint
        RETURNING
          task_id::text AS task_id,
          patient_id::text AS patient_id,
          assigned_to::text AS assigned_to,
          task_title,
          task_type,
          description,
          priority,
          status,
          due_at,
          completed_at,
          created_at
        `,
        [taskId, status]
      );

      const r = updated.rows[0];
      if (!r) return null;

      await client.query(
        `
        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
        VALUES ($1::bigint, 'REGISTRATION_TASK_UPDATED', 'registration_tasks', $2::bigint, $3::jsonb)
        `,
        [actorUserId, taskId, JSON.stringify({ status })]
      );

      return {
        taskId: r.task_id,
        patientId: r.patient_id,
        patientNumber: null,
        patientName: null,
        assignedTo: r.assigned_to,
        assignedToName: "",
        taskTitle: r.task_title,
        taskType: r.task_type,
        description: r.description,
        priority: r.priority,
        status: r.status,
        dueAt: r.due_at ? toIso(r.due_at) : null,
        completedAt: r.completed_at ? toIso(r.completed_at) : null,
        createdAt: toIso(r.created_at),
      };
    });
  }

  public async deleteTask(taskId: string): Promise<boolean> {
    const res = await query(
      `DELETE FROM registration_tasks WHERE task_id = $1::bigint`,
      [taskId]
    );
    return (res.rowCount ?? 0) > 0;
  }
}
