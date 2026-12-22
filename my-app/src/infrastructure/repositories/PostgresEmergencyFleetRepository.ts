import {
  AmbulanceAvailabilityStatus,
  AmbulanceFleetRecord,
  EmergencyPriority,
  EmergencyRequestRecord,
  EmergencyRequestStatus,
  EmergencyType,
} from "@/domain/entities/EmergencyFleet";
import {
  CreateEmergencyRequestRepoInput,
  IEmergencyFleetRepository,
} from "@/domain/repositories/IEmergencyFleetRepository";
import { query, withTransaction } from "@/infrastructure/database/dbClient";

interface EmergencyRequestRow {
  request_id: string;
  patient_name: string;
  patient_identifier: string | null;
  contact_number: string;
  emergency_type: string;
  priority: string;
  emergency_details: string | null;
  pickup_location: string;
  hospital_destination: string;
  additional_instructions: string | null;
  request_status: string;
  assigned_ambulance_id: string | null;
  assigned_vehicle_number: string | null;
  requested_by: string;
  requested_by_name: string;
  requested_at: Date;
  completed_at: Date | null;
}

interface AmbulanceFleetRow {
  ambulance_id: string;
  vehicle_number: string;
  availability_status: string;
  current_assignment_id: string | null;
  current_patient_name: string | null;
  updated_at: Date;
}

const REQUEST_SELECT = `
  SELECT
    er.request_id::text AS request_id,
    er.patient_name,
    er.patient_identifier,
    er.contact_number,
    er.emergency_type,
    er.priority,
    er.emergency_details,
    er.pickup_location,
    er.hospital_destination,
    er.additional_instructions,
    er.request_status,
    er.assigned_ambulance_id::text AS assigned_ambulance_id,
    af.vehicle_number AS assigned_vehicle_number,
    er.requested_by::text AS requested_by,
    u.full_name AS requested_by_name,
    er.requested_at,
    er.completed_at
  FROM public.emergency_requests er
  INNER JOIN public.users u ON u.user_id = er.requested_by
  LEFT JOIN public.ambulance_fleet af ON af.ambulance_id = er.assigned_ambulance_id
`;

const FLEET_SELECT = `
  SELECT
    af.ambulance_id::text AS ambulance_id,
    af.vehicle_number,
    af.availability_status,
    af.current_assignment_id::text AS current_assignment_id,
    er.patient_name AS current_patient_name,
    af.updated_at
  FROM public.ambulance_fleet af
  LEFT JOIN public.emergency_requests er ON er.request_id = af.current_assignment_id
`;

function mapRequestRow(row: EmergencyRequestRow): EmergencyRequestRecord {
  return {
    requestId: row.request_id,
    patientName: row.patient_name,
    patientIdentifier: row.patient_identifier,
    contactNumber: row.contact_number,
    emergencyType: row.emergency_type as EmergencyType,
    priority: row.priority as EmergencyPriority,
    emergencyDetails: row.emergency_details,
    pickupLocation: row.pickup_location,
    hospitalDestination: row.hospital_destination,
    additionalInstructions: row.additional_instructions,
    requestStatus: row.request_status as EmergencyRequestStatus,
    assignedAmbulanceId: row.assigned_ambulance_id,
    assignedVehicleNumber: row.assigned_vehicle_number,
    requestedBy: row.requested_by,
    requestedByName: row.requested_by_name,
    requestedAt: new Date(row.requested_at).toISOString(),
    completedAt: row.completed_at ? new Date(row.completed_at).toISOString() : null,
  };
}

function mapFleetRow(row: AmbulanceFleetRow): AmbulanceFleetRecord {
  return {
    ambulanceId: row.ambulance_id,
    vehicleNumber: row.vehicle_number,
    availabilityStatus: row.availability_status as AmbulanceAvailabilityStatus,
    currentAssignmentId: row.current_assignment_id,
    currentPatientName: row.current_patient_name,
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

/**
 * PostgreSQL implementation of IEmergencyFleetRepository using parameterized queries.
 */
export class PostgresEmergencyFleetRepository implements IEmergencyFleetRepository {
  public async listEmergencyRequests(): Promise<EmergencyRequestRecord[]> {
    const res = await query<EmergencyRequestRow>(
      `${REQUEST_SELECT}
       ORDER BY
         CASE er.request_status
           WHEN 'Pending' THEN 1
           WHEN 'Assigned' THEN 2
           WHEN 'In Transit' THEN 3
           WHEN 'Completed' THEN 4
           ELSE 5
         END,
         CASE er.priority
           WHEN 'Critical' THEN 1
           WHEN 'High' THEN 2
           ELSE 3
         END,
         er.requested_at DESC
       LIMIT 50`
    );

    return res.rows.map(mapRequestRow);
  }

  public async listAmbulanceFleet(): Promise<AmbulanceFleetRecord[]> {
    const res = await query<AmbulanceFleetRow>(
      `${FLEET_SELECT} ORDER BY af.ambulance_id ASC`
    );

    return res.rows.map(mapFleetRow);
  }

  public async createEmergencyRequest(
    input: CreateEmergencyRequestRepoInput
  ): Promise<EmergencyRequestRecord> {
    const inserted = await query<{ request_id: string }>(
      `
        INSERT INTO public.emergency_requests (
          patient_name,
          patient_identifier,
          contact_number,
          emergency_type,
          priority,
          emergency_details,
          pickup_location,
          hospital_destination,
          additional_instructions,
          request_status,
          requested_by
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Pending', $10::bigint)
        RETURNING request_id::text AS request_id
      `,
      [
        input.patientName,
        input.patientIdentifier,
        input.contactNumber,
        input.emergencyType,
        input.priority,
        input.emergencyDetails,
        input.pickupLocation,
        input.hospitalDestination,
        input.additionalInstructions,
        input.requestedByUserId,
      ]
    );

    const reqId = inserted.rows[0].request_id;
    const fetched = await query<EmergencyRequestRow>(
      `${REQUEST_SELECT} WHERE er.request_id = $1::bigint LIMIT 1`,
      [reqId]
    );
    return mapRequestRow(fetched.rows[0]);
  }

  public async assignAmbulanceToRequest(params: {
    requestId: string;
    ambulanceId: string;
  }): Promise<
    { ok: true; request: EmergencyRequestRecord } | { ok: false; reason: string }
  > {
    return withTransaction(async (client) => {
      const reqCheck = await client.query<{
        request_id: string;
        request_status: string;
        assigned_ambulance_id: string | null;
      }>(
        `
          SELECT
            request_id::text AS request_id,
            request_status,
            assigned_ambulance_id::text AS assigned_ambulance_id
          FROM public.emergency_requests
          WHERE request_id = $1::bigint
          FOR UPDATE
        `,
        [params.requestId]
      );

      if (reqCheck.rowCount !== 1) {
        return { ok: false, reason: "Emergency request not found." };
      }

      const reqRow = reqCheck.rows[0];
      if (
        reqRow.request_status === "Completed" ||
        reqRow.request_status === "Cancelled"
      ) {
        return {
          ok: false,
          reason: `Cannot assign an ambulance to a ${reqRow.request_status} request.`,
        };
      }

      const ambCheck = await client.query<{
        ambulance_id: string;
        availability_status: string;
      }>(
        `
          SELECT
            ambulance_id::text AS ambulance_id,
            availability_status
          FROM public.ambulance_fleet
          WHERE ambulance_id = $1::bigint
          FOR UPDATE
        `,
        [params.ambulanceId]
      );

      if (ambCheck.rowCount !== 1) {
        return { ok: false, reason: "Ambulance record not found." };
      }

      if (ambCheck.rows[0].availability_status !== "Available") {
        return {
          ok: false,
          reason: "Selected ambulance is not currently Available for dispatch.",
        };
      }

      // If request previously held another ambulance, release that previous assignment link.
      if (
        reqRow.assigned_ambulance_id &&
        reqRow.assigned_ambulance_id !== params.ambulanceId
      ) {
        await client.query(
          `
            UPDATE public.ambulance_fleet
            SET current_assignment_id = NULL, updated_at = NOW()
            WHERE ambulance_id = $1::bigint
              AND current_assignment_id = $2::bigint
          `,
          [reqRow.assigned_ambulance_id, params.requestId]
        );
      }

      await client.query(
        `
          UPDATE public.ambulance_fleet
          SET
            availability_status = 'On Duty',
            current_assignment_id = $1::bigint,
            updated_at = NOW()
          WHERE ambulance_id = $2::bigint
        `,
        [params.requestId, params.ambulanceId]
      );

      await client.query(
        `
          UPDATE public.emergency_requests
          SET
            assigned_ambulance_id = $1::bigint,
            request_status = 'Assigned',
            updated_at = NOW()
          WHERE request_id = $2::bigint
        `,
        [params.ambulanceId, params.requestId]
      );

      const fetched = await client.query<EmergencyRequestRow>(
        `${REQUEST_SELECT} WHERE er.request_id = $1::bigint LIMIT 1`,
        [params.requestId]
      );

      return { ok: true, request: mapRequestRow(fetched.rows[0]) };
    });
  }

  public async updateEmergencyRequestStatus(params: {
    requestId: string;
    status: EmergencyRequestStatus;
  }): Promise<EmergencyRequestRecord | null> {
    const isTerminal =
      params.status === "Completed" || params.status === "Cancelled";

    const updateRes = await query<{ request_id: string }>(
      `
        UPDATE public.emergency_requests
        SET
          request_status = $2,
          completed_at = CASE WHEN $3::boolean THEN COALESCE(completed_at, NOW()) ELSE NULL END,
          updated_at = NOW()
        WHERE request_id = $1::bigint
        RETURNING request_id::text AS request_id
      `,
      [params.requestId, params.status, isTerminal]
    );

    if (updateRes.rowCount !== 1) {
      return null;
    }

    const fetched = await query<EmergencyRequestRow>(
      `${REQUEST_SELECT} WHERE er.request_id = $1::bigint LIMIT 1`,
      [params.requestId]
    );
    return fetched.rows[0] ? mapRequestRow(fetched.rows[0]) : null;
  }

  public async updateAmbulanceAvailability(params: {
    ambulanceId: string;
    status: AmbulanceAvailabilityStatus;
    releaseAssignment?: boolean;
  }): Promise<AmbulanceFleetRecord | null> {
    const shouldRelease =
      Boolean(params.releaseAssignment) || params.status !== "On Duty";

    const updateRes = await query<{ ambulance_id: string }>(
      `
        UPDATE public.ambulance_fleet
        SET
          availability_status = $2,
          current_assignment_id = CASE WHEN $3::boolean THEN NULL ELSE current_assignment_id END,
          updated_at = NOW()
        WHERE ambulance_id = $1::bigint
        RETURNING ambulance_id::text AS ambulance_id
      `,
      [params.ambulanceId, params.status, shouldRelease]
    );

    if (updateRes.rowCount !== 1) {
      return null;
    }

    const fetched = await query<AmbulanceFleetRow>(
      `${FLEET_SELECT} WHERE af.ambulance_id = $1::bigint LIMIT 1`,
      [params.ambulanceId]
    );
    return fetched.rows[0] ? mapFleetRow(fetched.rows[0]) : null;
  }
}
