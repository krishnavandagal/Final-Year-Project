import {
  ConsultationItem,
  DoctorAppointmentItem,
  DoctorAssignedPatientItem,
  DoctorOverviewMetrics,
  DoctorReportItem,
} from "@/domain/entities/DashboardEntities";
import { DashboardError } from "@/domain/exceptions/DashboardError";
import {
  CreateConsultationInput,
  IDoctorDashboardRepository,
  UpdateConsultationInput,
} from "@/domain/repositories/IDoctorDashboardRepository";
import {
  AppointmentStatus,
  AppointmentVisitType,
  ConsultationStatus,
} from "@/domain/value-objects/DashboardStatusPolicy";
import { query, withTransaction } from "@/infrastructure/database/dbClient";

function toIso(value: Date | string | null | undefined): string {
  if (!value) return "";
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export class PostgresDoctorDashboardRepository implements IDoctorDashboardRepository {
  public async getOverviewMetrics(doctorId: string): Promise<DoctorOverviewMetrics> {
    const result = await query<{
      today_appointments: number;
      pending_consultations: number;
      assigned_patients: number;
      critical_patients: number;
      completed_reports: number;
    }>(
      `
      SELECT
        (SELECT COUNT(*)::int FROM appointments
         WHERE doctor_id = $1::bigint
           AND status IN ('Scheduled', 'Checked-In', 'In Progress')) AS today_appointments,
        (SELECT COUNT(*)::int FROM consultations
         WHERE doctor_id = $1::bigint
           AND status IN ('Pending', 'In Progress', 'Follow-Up Required')) AS pending_consultations,
        (SELECT COUNT(*)::int FROM doctor_patient_assignments
         WHERE doctor_id = $1::bigint
           AND assignment_status = 'Active') AS assigned_patients,
        (SELECT COUNT(*)::int FROM doctor_patient_assignments
         WHERE doctor_id = $1::bigint
           AND assignment_status = 'Active'
           AND care_priority IN ('Critical', 'High')) AS critical_patients,
        (SELECT COUNT(*)::int FROM doctor_reports
         WHERE doctor_id = $1::bigint
           AND status IN ('Finalized', 'Reviewed')) AS completed_reports
      `,
      [doctorId]
    );

    const r = result.rows[0];
    return {
      todayAppointments: r.today_appointments,
      pendingConsultations: r.pending_consultations,
      assignedPatients: r.assigned_patients,
      criticalPatients: r.critical_patients,
      completedReports: r.completed_reports,
    };
  }

  public async listAppointments(doctorId: string): Promise<DoctorAppointmentItem[]> {
    const result = await query<{
      appointment_id: string;
      appointment_code: string;
      patient_id: string;
      patient_number: string;
      patient_name: string;
      department_name: string;
      scheduled_start: Date;
      scheduled_end: Date | null;
      visit_type: AppointmentVisitType;
      reason: string;
      status: AppointmentStatus;
      notes: string | null;
    }>(
      `
      SELECT
        a.appointment_id::text AS appointment_id,
        a.appointment_code,
        a.patient_id::text AS patient_id,
        p.patient_number,
        p.full_name AS patient_name,
        d.department_name,
        a.scheduled_start,
        a.scheduled_end,
        a.visit_type,
        a.reason,
        a.status,
        a.notes
      FROM appointments a
      INNER JOIN patients p ON p.patient_id = a.patient_id
      INNER JOIN departments d ON d.department_id = a.department_id
      WHERE a.doctor_id = $1::bigint
      ORDER BY a.scheduled_start ASC
      `,
      [doctorId]
    );

    return result.rows.map((r) => ({
      appointmentId: r.appointment_id,
      appointmentCode: r.appointment_code,
      patientId: r.patient_id,
      patientNumber: r.patient_number,
      patientName: r.patient_name,
      departmentName: r.department_name,
      scheduledStart: toIso(r.scheduled_start),
      scheduledEnd: r.scheduled_end ? toIso(r.scheduled_end) : null,
      visitType: r.visit_type,
      reason: r.reason,
      status: r.status,
      notes: r.notes,
    }));
  }

  public async updateAppointmentStatus(
    appointmentId: string,
    doctorId: string,
    status: AppointmentStatus,
    notes?: string | null
  ): Promise<DoctorAppointmentItem | null> {
    return withTransaction(async (client) => {
      const updated = await client.query<{
        appointment_id: string;
        appointment_code: string;
        patient_id: string;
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
        SET status = $3,
            notes = COALESCE($4, notes)
        WHERE appointment_id = $1::bigint
          AND doctor_id = $2::bigint
        RETURNING
          appointment_id::text AS appointment_id,
          appointment_code,
          patient_id::text AS patient_id,
          department_id::text AS department_id,
          scheduled_start,
          scheduled_end,
          visit_type,
          reason,
          status,
          notes
        `,
        [appointmentId, doctorId, status, notes ?? null]
      );

      const row = updated.rows[0];
      if (!row) return null;

      await client.query(
        `
        INSERT INTO hospital_activities (actor_user_id, department_id, activity_type, title, description, severity, entity_type, entity_id)
        VALUES ($1::bigint, $2::bigint, 'APPOINTMENT_STATUS_UPDATED', $3, $4, 'Normal', 'appointments', $5::bigint)
        `,
        [
          doctorId,
          row.department_id,
          `Appointment ${row.appointment_code} updated`,
          `Doctor updated appointment status to ${status}.`,
          appointmentId,
        ]
      );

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
        [row.patient_id, row.department_id]
      );

      return {
        appointmentId: row.appointment_id,
        appointmentCode: row.appointment_code,
        patientId: row.patient_id,
        patientNumber: meta.rows[0]?.patient_number ?? "",
        patientName: meta.rows[0]?.patient_name ?? "",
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

  public async listAssignedPatients(doctorId: string): Promise<DoctorAssignedPatientItem[]> {
    const result = await query<{
      assignment_id: string;
      patient_id: string;
      patient_number: string;
      full_name: string;
      date_of_birth: Date;
      gender: string;
      blood_group: string | null;
      allergies: string | null;
      department_name: string | null;
      care_priority: string;
      assignment_status: string;
      ward_name: string | null;
      bed_number: string | null;
      assigned_at: Date;
    }>(
      `
      SELECT
        dpa.assignment_id::text AS assignment_id,
        p.patient_id::text AS patient_id,
        p.patient_number,
        p.full_name,
        p.date_of_birth,
        p.gender,
        p.blood_group,
        p.allergies,
        d.department_name,
        dpa.care_priority,
        dpa.assignment_status,
        b.ward_name,
        b.bed_number,
        dpa.assigned_at
      FROM doctor_patient_assignments dpa
      INNER JOIN patients p ON p.patient_id = dpa.patient_id
      LEFT JOIN departments d ON d.department_id = dpa.department_id
      LEFT JOIN admissions adm ON adm.patient_id = p.patient_id AND adm.status = 'Admitted'
      LEFT JOIN bed_assignments ba ON ba.admission_id = adm.admission_id AND ba.released_at IS NULL
      LEFT JOIN beds b ON b.bed_id = ba.bed_id
      WHERE dpa.doctor_id = $1::bigint
      ORDER BY
        CASE dpa.care_priority
          WHEN 'Critical' THEN 1
          WHEN 'High' THEN 2
          WHEN 'Standard' THEN 3
          ELSE 4
        END,
        dpa.assigned_at DESC
      `,
      [doctorId]
    );

    return result.rows.map((r) => ({
      assignmentId: r.assignment_id,
      patientId: r.patient_id,
      patientNumber: r.patient_number,
      fullName: r.full_name,
      dateOfBirth: toIso(r.date_of_birth).slice(0, 10),
      gender: r.gender,
      bloodGroup: r.blood_group,
      allergies: r.allergies,
      departmentName: r.department_name,
      carePriority: r.care_priority,
      assignmentStatus: r.assignment_status,
      wardName: r.ward_name,
      bedNumber: r.bed_number,
      assignedAt: toIso(r.assigned_at),
    }));
  }

  public async listConsultations(doctorId: string): Promise<ConsultationItem[]> {
    const result = await query<{
      consultation_id: string;
      appointment_id: string | null;
      patient_id: string;
      patient_number: string;
      patient_name: string;
      department_name: string | null;
      chief_complaint: string;
      clinical_notes: string | null;
      diagnosis: string | null;
      treatment_plan: string | null;
      status: ConsultationStatus;
      consulted_at: Date;
      updated_at: Date;
    }>(
      `
      SELECT
        c.consultation_id::text AS consultation_id,
        c.appointment_id::text AS appointment_id,
        c.patient_id::text AS patient_id,
        p.patient_number,
        p.full_name AS patient_name,
        d.department_name,
        c.chief_complaint,
        c.clinical_notes,
        c.diagnosis,
        c.treatment_plan,
        c.status,
        c.consulted_at,
        c.updated_at
      FROM consultations c
      INNER JOIN patients p ON p.patient_id = c.patient_id
      LEFT JOIN departments d ON d.department_id = c.department_id
      WHERE c.doctor_id = $1::bigint
      ORDER BY c.consulted_at DESC
      `,
      [doctorId]
    );

    return result.rows.map((r) => ({
      consultationId: r.consultation_id,
      appointmentId: r.appointment_id,
      patientId: r.patient_id,
      patientNumber: r.patient_number,
      patientName: r.patient_name,
      departmentName: r.department_name,
      chiefComplaint: r.chief_complaint,
      clinicalNotes: r.clinical_notes,
      diagnosis: r.diagnosis,
      treatmentPlan: r.treatment_plan,
      status: r.status,
      consultedAt: toIso(r.consulted_at),
      updatedAt: toIso(r.updated_at),
    }));
  }

  public async createConsultation(input: CreateConsultationInput): Promise<ConsultationItem> {
    return withTransaction(async (client) => {
      // Ensure doctor is assigned to this patient (or has appointment with this patient)
      const accessCheck = await client.query(
        `
        SELECT 1
        FROM doctor_patient_assignments
        WHERE doctor_id = $1::bigint AND patient_id = $2::bigint
        UNION ALL
        SELECT 1
        FROM appointments
        WHERE doctor_id = $1::bigint AND patient_id = $2::bigint
        LIMIT 1
        `,
        [input.doctorId, input.patientId]
      );

      if (accessCheck.rowCount === 0) {
        throw new DashboardError(
          "Patient is not assigned to this doctor.",
          403,
          "FORBIDDEN"
        );
      }

      const deptRes = await client.query<{ department_id: string }>(
        `SELECT department_id::text AS department_id FROM users WHERE user_id = $1::bigint`,
        [input.doctorId]
      );
      const departmentId = deptRes.rows[0]?.department_id ?? null;

      const inserted = await client.query<{
        consultation_id: string;
        appointment_id: string | null;
        patient_id: string;
        chief_complaint: string;
        clinical_notes: string | null;
        diagnosis: string | null;
        treatment_plan: string | null;
        status: ConsultationStatus;
        consulted_at: Date;
        updated_at: Date;
      }>(
        `
        INSERT INTO consultations (
          appointment_id, patient_id, doctor_id, department_id,
          chief_complaint, clinical_notes, diagnosis, treatment_plan, status
        )
        VALUES ($1::bigint, $2::bigint, $3::bigint, $4::bigint, $5, $6, $7, $8, $9)
        RETURNING
          consultation_id::text AS consultation_id,
          appointment_id::text AS appointment_id,
          patient_id::text AS patient_id,
          chief_complaint,
          clinical_notes,
          diagnosis,
          treatment_plan,
          status,
          consulted_at,
          updated_at
        `,
        [
          input.appointmentId ?? null,
          input.patientId,
          input.doctorId,
          departmentId,
          input.chiefComplaint,
          input.clinicalNotes ?? null,
          input.diagnosis ?? null,
          input.treatmentPlan ?? null,
          input.status,
        ]
      );

      const row = inserted.rows[0];

      if (input.appointmentId) {
        const nextAppointmentStatus =
          input.status === "Completed" ? "Completed" : "In Progress";
        await client.query(
          `
          UPDATE appointments
          SET status = $3
          WHERE appointment_id = $1::bigint AND doctor_id = $2::bigint
          `,
          [input.appointmentId, input.doctorId, nextAppointmentStatus]
        );
      }

      const patientMeta = await client.query<{
        patient_number: string;
        full_name: string;
      }>(`SELECT patient_number, full_name FROM patients WHERE patient_id = $1::bigint`, [
        input.patientId,
      ]);

      return {
        consultationId: row.consultation_id,
        appointmentId: row.appointment_id,
        patientId: row.patient_id,
        patientNumber: patientMeta.rows[0]?.patient_number ?? "",
        patientName: patientMeta.rows[0]?.full_name ?? "",
        departmentName: null,
        chiefComplaint: row.chief_complaint,
        clinicalNotes: row.clinical_notes,
        diagnosis: row.diagnosis,
        treatmentPlan: row.treatment_plan,
        status: row.status,
        consultedAt: toIso(row.consulted_at),
        updatedAt: toIso(row.updated_at),
      };
    });
  }

  public async updateConsultation(
    input: UpdateConsultationInput
  ): Promise<ConsultationItem | null> {
    return withTransaction(async (client) => {
      const updated = await client.query<{
        consultation_id: string;
        appointment_id: string | null;
        patient_id: string;
        chief_complaint: string;
        clinical_notes: string | null;
        diagnosis: string | null;
        treatment_plan: string | null;
        status: ConsultationStatus;
        consulted_at: Date;
        updated_at: Date;
      }>(
        `
        UPDATE consultations
        SET clinical_notes = COALESCE($3, clinical_notes),
            diagnosis = COALESCE($4, diagnosis),
            treatment_plan = COALESCE($5, treatment_plan),
            status = COALESCE($6, status)
        WHERE consultation_id = $1::bigint
          AND doctor_id = $2::bigint
        RETURNING
          consultation_id::text AS consultation_id,
          appointment_id::text AS appointment_id,
          patient_id::text AS patient_id,
          chief_complaint,
          clinical_notes,
          diagnosis,
          treatment_plan,
          status,
          consulted_at,
          updated_at
        `,
        [
          input.consultationId,
          input.doctorId,
          input.clinicalNotes ?? null,
          input.diagnosis ?? null,
          input.treatmentPlan ?? null,
          input.status ?? null,
        ]
      );

      const row = updated.rows[0];
      if (!row) return null;

      if (row.appointment_id && input.status === "Completed") {
        await client.query(
          `UPDATE appointments SET status = 'Completed' WHERE appointment_id = $1::bigint AND doctor_id = $2::bigint`,
          [row.appointment_id, input.doctorId]
        );
      }

      const patientMeta = await client.query<{
        patient_number: string;
        full_name: string;
      }>(`SELECT patient_number, full_name FROM patients WHERE patient_id = $1::bigint`, [
        row.patient_id,
      ]);

      return {
        consultationId: row.consultation_id,
        appointmentId: row.appointment_id,
        patientId: row.patient_id,
        patientNumber: patientMeta.rows[0]?.patient_number ?? "",
        patientName: patientMeta.rows[0]?.full_name ?? "",
        departmentName: null,
        chiefComplaint: row.chief_complaint,
        clinicalNotes: row.clinical_notes,
        diagnosis: row.diagnosis,
        treatmentPlan: row.treatment_plan,
        status: row.status,
        consultedAt: toIso(row.consulted_at),
        updatedAt: toIso(row.updated_at),
      };
    });
  }

  public async listActivityAndReports(doctorId: string): Promise<{
    reports: DoctorReportItem[];
    recentConsultations: ConsultationItem[];
  }> {
    const [reportsRes, recentConsultations] = await Promise.all([
      query<{
        report_id: string;
        patient_id: string;
        patient_number: string;
        patient_name: string;
        consultation_id: string | null;
        report_title: string;
        report_type: string;
        summary: string;
        status: string;
        created_at: Date;
      }>(
        `
        SELECT
          dr.report_id::text AS report_id,
          dr.patient_id::text AS patient_id,
          p.patient_number,
          p.full_name AS patient_name,
          dr.consultation_id::text AS consultation_id,
          dr.report_title,
          dr.report_type,
          dr.summary,
          dr.status,
          dr.created_at
        FROM doctor_reports dr
        INNER JOIN patients p ON p.patient_id = dr.patient_id
        WHERE dr.doctor_id = $1::bigint
        ORDER BY dr.created_at DESC
        `,
        [doctorId]
      ),
      this.listConsultations(doctorId),
    ]);

    return {
      reports: reportsRes.rows.map((r) => ({
        reportId: r.report_id,
        patientId: r.patient_id,
        patientNumber: r.patient_number,
        patientName: r.patient_name,
        consultationId: r.consultation_id,
        reportTitle: r.report_title,
        reportType: r.report_type,
        summary: r.summary,
        status: r.status,
        createdAt: toIso(r.created_at),
      })),
      recentConsultations: recentConsultations.slice(0, 10),
    };
  }
}
