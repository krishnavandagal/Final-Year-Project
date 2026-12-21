import {
  AmbulanceOverviewMetrics,
  AmbulanceVehicleItem,
  EmergencyHandoverItem,
  EmergencyRequestItem,
} from "@/domain/entities/DashboardEntities";
import { DashboardError } from "@/domain/exceptions/DashboardError";
import {
  CreateHandoverInput,
  IAmbulanceDashboardRepository,
} from "@/domain/repositories/IAmbulanceDashboardRepository";
import {
  AmbulanceStatus,
  EmergencyRequestStatus,
  HandoverStatus,
  TriageLevel,
} from "@/domain/value-objects/DashboardStatusPolicy";
import { query, withTransaction } from "@/infrastructure/database/dbClient";

function toIso(value: Date | string | null | undefined): string {
  if (!value) return "";
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export class PostgresAmbulanceDashboardRepository implements IAmbulanceDashboardRepository {
  public async getOverviewMetrics(staffId: string): Promise<AmbulanceOverviewMetrics> {
    const result = await query<{
      active_requests: number;
      critical_requests: number;
      available_vehicles: number;
      active_vehicles: number;
      pending_handovers: number;
    }>(
      `
      SELECT
        (SELECT COUNT(*)::int FROM emergency_requests
         WHERE (assigned_staff_id = $1::bigint OR assigned_staff_id IS NULL)
           AND status NOT IN ('Handed Over', 'Cancelled')) AS active_requests,
        (SELECT COUNT(*)::int FROM emergency_requests
         WHERE (assigned_staff_id = $1::bigint OR assigned_staff_id IS NULL)
           AND priority = 'Critical'
           AND status NOT IN ('Handed Over', 'Cancelled')) AS critical_requests,
        (SELECT COUNT(*)::int FROM ambulances WHERE status = 'Available') AS available_vehicles,
        (SELECT COUNT(*)::int FROM ambulances
         WHERE (assigned_staff_id = $1::bigint OR assigned_staff_id IS NULL)
           AND status NOT IN ('Available', 'Maintenance')) AS active_vehicles,
        (SELECT COUNT(*)::int FROM emergency_handover
         WHERE handed_over_by = $1::bigint AND handover_status = 'Pending') AS pending_handovers
      `,
      [staffId]
    );

    const r = result.rows[0];
    return {
      activeRequests: r.active_requests,
      criticalRequests: r.critical_requests,
      availableVehicles: r.available_vehicles,
      activeVehicles: r.active_vehicles,
      pendingHandovers: r.pending_handovers,
    };
  }

  public async listEmergencyRequests(staffId: string): Promise<EmergencyRequestItem[]> {
    const result = await query<{
      request_id: string;
      request_code: string;
      patient_id: string | null;
      patient_name: string;
      caller_phone: string | null;
      pickup_location: string;
      destination_department_id: string | null;
      destination_department_name: string | null;
      assigned_ambulance_id: string | null;
      assigned_call_sign: string | null;
      incident_type: string;
      priority: string;
      status: EmergencyRequestStatus;
      notes: string | null;
      requested_at: Date;
      dispatched_at: Date | null;
      completed_at: Date | null;
    }>(
      `
      SELECT
        er.request_id::text AS request_id,
        er.request_code,
        er.patient_id::text AS patient_id,
        er.patient_name,
        er.caller_phone,
        er.pickup_location,
        er.destination_department_id::text AS destination_department_id,
        d.department_name AS destination_department_name,
        er.assigned_ambulance_id::text AS assigned_ambulance_id,
        a.call_sign AS assigned_call_sign,
        er.incident_type,
        er.priority,
        er.status,
        er.notes,
        er.requested_at,
        er.dispatched_at,
        er.completed_at
      FROM emergency_requests er
      LEFT JOIN departments d ON d.department_id = er.destination_department_id
      LEFT JOIN ambulances a ON a.ambulance_id = er.assigned_ambulance_id
      WHERE er.assigned_staff_id = $1::bigint OR er.assigned_staff_id IS NULL
      ORDER BY
        CASE er.priority
          WHEN 'Critical' THEN 1
          WHEN 'High' THEN 2
          WHEN 'Medium' THEN 3
          ELSE 4
        END,
        er.requested_at DESC
      `,
      [staffId]
    );

    return result.rows.map((r) => ({
      requestId: r.request_id,
      requestCode: r.request_code,
      patientId: r.patient_id,
      patientName: r.patient_name,
      callerPhone: r.caller_phone,
      pickupLocation: r.pickup_location,
      destinationDepartmentId: r.destination_department_id,
      destinationDepartmentName: r.destination_department_name,
      assignedAmbulanceId: r.assigned_ambulance_id,
      assignedCallSign: r.assigned_call_sign,
      incidentType: r.incident_type,
      priority: r.priority,
      status: r.status,
      notes: r.notes,
      requestedAt: toIso(r.requested_at),
      dispatchedAt: r.dispatched_at ? toIso(r.dispatched_at) : null,
      completedAt: r.completed_at ? toIso(r.completed_at) : null,
    }));
  }

  public async updateEmergencyRequestStatus(
    requestId: string,
    staffId: string,
    status: EmergencyRequestStatus,
    notes?: string | null
  ): Promise<EmergencyRequestItem | null> {
    return withTransaction(async (client) => {
      const updated = await client.query<{
        request_id: string;
        request_code: string;
        patient_id: string | null;
        patient_name: string;
        caller_phone: string | null;
        pickup_location: string;
        destination_department_id: string | null;
        assigned_ambulance_id: string | null;
        incident_type: string;
        priority: string;
        status: EmergencyRequestStatus;
        notes: string | null;
        requested_at: Date;
        dispatched_at: Date | null;
        completed_at: Date | null;
      }>(
        `
        UPDATE emergency_requests
        SET status = $3::text,
            notes = COALESCE($4::text, notes),
            assigned_staff_id = COALESCE(assigned_staff_id, $2::bigint),
            dispatched_at = CASE WHEN $3::text IN ('Dispatched', 'En Route') AND dispatched_at IS NULL THEN CURRENT_TIMESTAMP ELSE dispatched_at END,
            completed_at = CASE WHEN $3::text IN ('Handed Over', 'Cancelled') THEN CURRENT_TIMESTAMP ELSE completed_at END
        WHERE request_id = $1::bigint
          AND (assigned_staff_id = $2::bigint OR assigned_staff_id IS NULL)
        RETURNING
          request_id::text AS request_id,
          request_code,
          patient_id::text AS patient_id,
          patient_name,
          caller_phone,
          pickup_location,
          destination_department_id::text AS destination_department_id,
          assigned_ambulance_id::text AS assigned_ambulance_id,
          incident_type,
          priority,
          status,
          notes,
          requested_at,
          dispatched_at,
          completed_at
        `,
        [requestId, staffId, status, notes ?? null]
      );

      const row = updated.rows[0];
      if (!row) return null;

      await client.query(
        `
        INSERT INTO hospital_activities (actor_user_id, department_id, activity_type, title, description, severity, entity_type, entity_id)
        VALUES ($1::bigint, $2::bigint, 'EMERGENCY_REQUEST_UPDATED', $3, $4, 'High', 'emergency_requests', $5::bigint)
        `,
        [
          staffId,
          row.destination_department_id,
          `Emergency ${row.request_code} status: ${status}`,
          `Updated emergency request for ${row.patient_name}.`,
          requestId,
        ]
      );

      return {
        requestId: row.request_id,
        requestCode: row.request_code,
        patientId: row.patient_id,
        patientName: row.patient_name,
        callerPhone: row.caller_phone,
        pickupLocation: row.pickup_location,
        destinationDepartmentId: row.destination_department_id,
        destinationDepartmentName: null,
        assignedAmbulanceId: row.assigned_ambulance_id,
        assignedCallSign: null,
        incidentType: row.incident_type,
        priority: row.priority,
        status: row.status,
        notes: row.notes,
        requestedAt: toIso(row.requested_at),
        dispatchedAt: row.dispatched_at ? toIso(row.dispatched_at) : null,
        completedAt: row.completed_at ? toIso(row.completed_at) : null,
      };
    });
  }

  public async listVehicles(staffId: string): Promise<AmbulanceVehicleItem[]> {
    const result = await query<{
      ambulance_id: string;
      vehicle_number: string;
      call_sign: string;
      vehicle_type: string;
      assigned_staff_id: string | null;
      assigned_staff_name: string | null;
      department_name: string | null;
      status: AmbulanceStatus;
      current_location: string | null;
      last_updated_at: Date;
    }>(
      `
      SELECT
        a.ambulance_id::text AS ambulance_id,
        a.vehicle_number,
        a.call_sign,
        a.vehicle_type,
        a.assigned_staff_id::text AS assigned_staff_id,
        u.full_name AS assigned_staff_name,
        d.department_name,
        a.status,
        a.current_location,
        a.last_updated_at
      FROM ambulances a
      LEFT JOIN users u ON u.user_id = a.assigned_staff_id
      LEFT JOIN departments d ON d.department_id = a.department_id
      WHERE a.assigned_staff_id = $1::bigint OR a.assigned_staff_id IS NULL
      ORDER BY a.call_sign ASC
      `,
      [staffId]
    );

    return result.rows.map((r) => ({
      ambulanceId: r.ambulance_id,
      vehicleNumber: r.vehicle_number,
      callSign: r.call_sign,
      vehicleType: r.vehicle_type,
      assignedStaffId: r.assigned_staff_id,
      assignedStaffName: r.assigned_staff_name,
      departmentName: r.department_name,
      status: r.status,
      currentLocation: r.current_location,
      lastUpdatedAt: toIso(r.last_updated_at),
    }));
  }

  public async updateVehicleStatus(
    ambulanceId: string,
    staffId: string,
    status: AmbulanceStatus,
    currentLocation?: string | null,
    notes?: string | null
  ): Promise<AmbulanceVehicleItem | null> {
    return withTransaction(async (client) => {
      const existing = await client.query<{ status: string }>(
        `
        SELECT status FROM ambulances
        WHERE ambulance_id = $1::bigint
          AND (assigned_staff_id = $2::bigint OR assigned_staff_id IS NULL)
        FOR UPDATE
        `,
        [ambulanceId, staffId]
      );

      if (existing.rowCount === 0) return null;
      const previousStatus = existing.rows[0].status;

      const updated = await client.query<{
        ambulance_id: string;
        vehicle_number: string;
        call_sign: string;
        vehicle_type: string;
        assigned_staff_id: string | null;
        status: AmbulanceStatus;
        current_location: string | null;
        last_updated_at: Date;
      }>(
        `
        UPDATE ambulances
        SET status = $3,
            current_location = COALESCE($4, current_location),
            last_updated_at = CURRENT_TIMESTAMP
        WHERE ambulance_id = $1::bigint
          AND (assigned_staff_id = $2::bigint OR assigned_staff_id IS NULL)
        RETURNING
          ambulance_id::text AS ambulance_id,
          vehicle_number,
          call_sign,
          vehicle_type,
          assigned_staff_id::text AS assigned_staff_id,
          status,
          current_location,
          last_updated_at
        `,
        [ambulanceId, staffId, status, currentLocation ?? null]
      );

      const row = updated.rows[0];

      await client.query(
        `
        INSERT INTO ambulance_status_history (
          ambulance_id, previous_status, new_status, location, changed_by, notes
        )
        VALUES ($1::bigint, $2, $3, $4, $5::bigint, $6)
        `,
        [
          ambulanceId,
          previousStatus,
          status,
          row.current_location,
          staffId,
          notes ?? null,
        ]
      );

      return {
        ambulanceId: row.ambulance_id,
        vehicleNumber: row.vehicle_number,
        callSign: row.call_sign,
        vehicleType: row.vehicle_type,
        assignedStaffId: row.assigned_staff_id,
        assignedStaffName: null,
        departmentName: null,
        status: row.status,
        currentLocation: row.current_location,
        lastUpdatedAt: toIso(row.last_updated_at),
      };
    });
  }

  public async listHandovers(staffId: string): Promise<EmergencyHandoverItem[]> {
    const result = await query<{
      handover_id: string;
      request_id: string;
      request_code: string;
      ambulance_id: string;
      call_sign: string;
      patient_id: string | null;
      patient_name: string;
      receiving_department_name: string | null;
      triage_level: TriageLevel;
      clinical_summary: string;
      interventions_given: string | null;
      handover_status: HandoverStatus;
      handed_over_at: Date;
      accepted_at: Date | null;
    }>(
      `
      SELECT
        eh.handover_id::text AS handover_id,
        eh.request_id::text AS request_id,
        er.request_code,
        eh.ambulance_id::text AS ambulance_id,
        a.call_sign,
        eh.patient_id::text AS patient_id,
        er.patient_name,
        d.department_name AS receiving_department_name,
        eh.triage_level,
        eh.clinical_summary,
        eh.interventions_given,
        eh.handover_status,
        eh.handed_over_at,
        eh.accepted_at
      FROM emergency_handover eh
      INNER JOIN emergency_requests er ON er.request_id = eh.request_id
      INNER JOIN ambulances a ON a.ambulance_id = eh.ambulance_id
      LEFT JOIN departments d ON d.department_id = eh.receiving_department_id
      WHERE eh.handed_over_by = $1::bigint
      ORDER BY eh.handed_over_at DESC
      `,
      [staffId]
    );

    return result.rows.map((r) => ({
      handoverId: r.handover_id,
      requestId: r.request_id,
      requestCode: r.request_code,
      ambulanceId: r.ambulance_id,
      callSign: r.call_sign,
      patientId: r.patient_id,
      patientName: r.patient_name,
      receivingDepartmentName: r.receiving_department_name,
      triageLevel: r.triage_level,
      clinicalSummary: r.clinical_summary,
      interventionsGiven: r.interventions_given,
      handoverStatus: r.handover_status,
      handedOverAt: toIso(r.handed_over_at),
      acceptedAt: r.accepted_at ? toIso(r.accepted_at) : null,
    }));
  }

  public async createHandover(
    input: CreateHandoverInput
  ): Promise<EmergencyHandoverItem> {
    return withTransaction(async (client) => {
      const reqRes = await client.query<{
        request_id: string;
        request_code: string;
        patient_id: string | null;
        patient_name: string;
        destination_department_id: string | null;
      }>(
        `
        SELECT request_id::text AS request_id, request_code, patient_id::text AS patient_id,
               patient_name, destination_department_id::text AS destination_department_id
        FROM emergency_requests
        WHERE request_id = $1::bigint
          AND (assigned_staff_id = $2::bigint OR assigned_staff_id IS NULL)
        `,
        [input.requestId, input.handedOverBy]
      );

      const reqRow = reqRes.rows[0];
      if (!reqRow) {
        throw new DashboardError("Emergency request not found.", 404, "NOT_FOUND");
      }

      const ambRes = await client.query<{ call_sign: string }>(
        `SELECT call_sign FROM ambulances WHERE ambulance_id = $1::bigint`,
        [input.ambulanceId]
      );
      if (ambRes.rowCount === 0) {
        throw new DashboardError("Ambulance vehicle not found.", 404, "NOT_FOUND");
      }

      const inserted = await client.query<{
        handover_id: string;
        triage_level: TriageLevel;
        clinical_summary: string;
        interventions_given: string | null;
        handover_status: HandoverStatus;
        handed_over_at: Date;
        accepted_at: Date | null;
      }>(
        `
        INSERT INTO emergency_handover (
          request_id, ambulance_id, patient_id, handed_over_by,
          receiving_department_id, triage_level, clinical_summary, interventions_given
        )
        VALUES ($1::bigint, $2::bigint, $3::bigint, $4::bigint, $5::bigint, $6, $7, $8)
        RETURNING
          handover_id::text AS handover_id,
          triage_level,
          clinical_summary,
          interventions_given,
          handover_status,
          handed_over_at,
          accepted_at
        `,
        [
          input.requestId,
          input.ambulanceId,
          reqRow.patient_id,
          input.handedOverBy,
          input.receivingDepartmentId ?? reqRow.destination_department_id,
          input.triageLevel,
          input.clinicalSummary,
          input.interventionsGiven ?? null,
        ]
      );

      await client.query(
        `
        UPDATE emergency_requests
        SET status = 'Handed Over', completed_at = COALESCE(completed_at, CURRENT_TIMESTAMP)
        WHERE request_id = $1::bigint
        `,
        [input.requestId]
      );

      await client.query(
        `UPDATE ambulances SET status = 'At Hospital', last_updated_at = CURRENT_TIMESTAMP WHERE ambulance_id = $1::bigint`,
        [input.ambulanceId]
      );

      const h = inserted.rows[0];
      return {
        handoverId: h.handover_id,
        requestId: reqRow.request_id,
        requestCode: reqRow.request_code,
        ambulanceId: input.ambulanceId,
        callSign: ambRes.rows[0].call_sign,
        patientId: reqRow.patient_id,
        patientName: reqRow.patient_name,
        receivingDepartmentName: null,
        triageLevel: h.triage_level,
        clinicalSummary: h.clinical_summary,
        interventionsGiven: h.interventions_given,
        handoverStatus: h.handover_status,
        handedOverAt: toIso(h.handed_over_at),
        acceptedAt: h.accepted_at ? toIso(h.accepted_at) : null,
      };
    });
  }

  public async updateHandoverStatus(
    handoverId: string,
    staffId: string,
    handoverStatus: HandoverStatus
  ): Promise<EmergencyHandoverItem | null> {
    const updated = await query<{
      handover_id: string;
      request_id: string;
      ambulance_id: string;
      patient_id: string | null;
      triage_level: TriageLevel;
      clinical_summary: string;
      interventions_given: string | null;
      handover_status: HandoverStatus;
      handed_over_at: Date;
      accepted_at: Date | null;
    }>(
      `
      UPDATE emergency_handover
      SET handover_status = $3::text,
          accepted_at = CASE WHEN $3::text IN ('Accepted', 'Completed') AND accepted_at IS NULL THEN CURRENT_TIMESTAMP ELSE accepted_at END
      WHERE handover_id = $1::bigint
        AND handed_over_by = $2::bigint
      RETURNING
        handover_id::text AS handover_id,
        request_id::text AS request_id,
        ambulance_id::text AS ambulance_id,
        patient_id::text AS patient_id,
        triage_level,
        clinical_summary,
        interventions_given,
        handover_status,
        handed_over_at,
        accepted_at
      `,
      [handoverId, staffId, handoverStatus]
    );

    const row = updated.rows[0];
    if (!row) return null;

    return {
      handoverId: row.handover_id,
      requestId: row.request_id,
      requestCode: "",
      ambulanceId: row.ambulance_id,
      callSign: "",
      patientId: row.patient_id,
      patientName: "",
      receivingDepartmentName: null,
      triageLevel: row.triage_level,
      clinicalSummary: row.clinical_summary,
      interventionsGiven: row.interventions_given,
      handoverStatus: row.handover_status,
      handedOverAt: toIso(row.handed_over_at),
      acceptedAt: row.accepted_at ? toIso(row.accepted_at) : null,
    };
  }
}
