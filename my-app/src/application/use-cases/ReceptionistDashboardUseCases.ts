import { DashboardError } from "@/domain/exceptions/DashboardError";
import { IReceptionistDashboardRepository } from "@/domain/repositories/IReceptionistDashboardRepository";
import {
  APPOINTMENT_STATUSES,
  APPOINTMENT_VISIT_TYPES,
  assertNonEmptyText,
  assertPositiveId,
  assertValidEnum,
  BLOOD_GROUPS,
  PATIENT_GENDERS,
  QUEUE_PRIORITIES,
  QUEUE_STATUSES,
  REGISTRATION_TASK_PRIORITIES,
  REGISTRATION_TASK_STATUSES,
  REGISTRATION_TASK_TYPES,
} from "@/domain/value-objects/DashboardStatusPolicy";
import { ReceptionistOverviewDto } from "@/application/dto/DashboardDtos";

export class ReceptionistDashboardUseCases {
  constructor(private readonly repository: IReceptionistDashboardRepository) {}

  public async getOverview(): Promise<ReceptionistOverviewDto> {
    const [metrics, queue, appointments] = await Promise.all([
      this.repository.getOverviewMetrics(),
      this.repository.listQueue(),
      this.repository.listAppointments(),
    ]);

    return {
      metrics,
      waitingQueue: queue.filter(
        (q) => q.queueStatus === "Waiting" || q.queueStatus === "In Consultation"
      ),
      upcomingAppointments: appointments.slice(0, 10),
    };
  }

  public listAppointments() {
    return this.repository.listAppointments();
  }

  public createAppointment(
    actorUserId: string,
    payload: {
      patientId?: unknown;
      doctorId?: unknown;
      departmentId?: unknown;
      scheduledStart?: unknown;
      scheduledEnd?: unknown;
      visitType?: unknown;
      reason?: unknown;
    }
  ) {
    const patientId = assertPositiveId(payload.patientId, "patientId");
    const doctorId = assertPositiveId(payload.doctorId, "doctorId");
    const departmentId = assertPositiveId(payload.departmentId, "departmentId");
    const scheduledStart = assertNonEmptyText(payload.scheduledStart, "scheduledStart", 64);
    const reason = assertNonEmptyText(payload.reason, "reason", 500);
    const visitType = payload.visitType
      ? assertValidEnum(payload.visitType, APPOINTMENT_VISIT_TYPES, "visitType")
      : "Consultation";

    if (Number.isNaN(Date.parse(scheduledStart))) {
      throw new DashboardError("Invalid scheduledStart timestamp.", 400, "VALIDATION_ERROR");
    }

    const scheduledEnd =
      typeof payload.scheduledEnd === "string" && payload.scheduledEnd.trim()
        ? payload.scheduledEnd.trim()
        : null;

    if (scheduledEnd && Number.isNaN(Date.parse(scheduledEnd))) {
      throw new DashboardError("Invalid scheduledEnd timestamp.", 400, "VALIDATION_ERROR");
    }

    return this.repository.createAppointment({
      createdBy: actorUserId,
      patientId,
      doctorId,
      departmentId,
      scheduledStart,
      scheduledEnd,
      visitType,
      reason,
    });
  }

  public async updateAppointmentStatus(
    actorUserId: string,
    payload: { appointmentId?: unknown; status?: unknown }
  ) {
    const appointmentId = assertPositiveId(payload.appointmentId, "appointmentId");
    const status = assertValidEnum(payload.status, APPOINTMENT_STATUSES, "appointment status");
    const updated = await this.repository.updateAppointmentStatus(
      appointmentId,
      status,
      actorUserId
    );
    if (!updated) {
      throw new DashboardError("Appointment not found.", 404, "NOT_FOUND");
    }
    return updated;
  }

  public listQueue() {
    return this.repository.listQueue();
  }

  public createCheckin(
    actorUserId: string,
    payload: {
      patientId?: unknown;
      appointmentId?: unknown;
      departmentId?: unknown;
      assignedDoctorId?: unknown;
      visitReason?: unknown;
      priority?: unknown;
    }
  ) {
    const patientId = assertPositiveId(payload.patientId, "patientId");
    const departmentId = assertPositiveId(payload.departmentId, "departmentId");
    const appointmentId =
      payload.appointmentId !== undefined && payload.appointmentId !== null
        ? assertPositiveId(payload.appointmentId, "appointmentId")
        : null;
    const assignedDoctorId =
      payload.assignedDoctorId !== undefined && payload.assignedDoctorId !== null
        ? assertPositiveId(payload.assignedDoctorId, "assignedDoctorId")
        : null;
    const visitReason = assertNonEmptyText(payload.visitReason, "visitReason", 500);
    const priority = payload.priority
      ? assertValidEnum(payload.priority, QUEUE_PRIORITIES, "priority")
      : "Normal";

    return this.repository.createCheckin({
      checkedInBy: actorUserId,
      patientId,
      appointmentId,
      departmentId,
      assignedDoctorId,
      visitReason,
      priority,
    });
  }

  public async updateQueueStatus(
    actorUserId: string,
    payload: { checkinId?: unknown; queueStatus?: unknown }
  ) {
    const checkinId = assertPositiveId(payload.checkinId, "checkinId");
    const queueStatus = assertValidEnum(payload.queueStatus, QUEUE_STATUSES, "queueStatus");
    const updated = await this.repository.updateQueueStatus(
      checkinId,
      queueStatus,
      actorUserId
    );
    if (!updated) {
      throw new DashboardError("Queue check-in record not found.", 404, "NOT_FOUND");
    }
    return updated;
  }

  public listRegistrations() {
    return this.repository.listRegistrations();
  }

  public registerPatient(
    actorUserId: string,
    payload: {
      fullName?: unknown;
      dateOfBirth?: unknown;
      gender?: unknown;
      phone?: unknown;
      email?: unknown;
      address?: unknown;
      bloodGroup?: unknown;
      allergies?: unknown;
    }
  ) {
    const fullName = assertNonEmptyText(payload.fullName, "fullName", 150);
    const dateOfBirth = assertNonEmptyText(payload.dateOfBirth, "dateOfBirth", 20);
    if (Number.isNaN(Date.parse(dateOfBirth))) {
      throw new DashboardError("Invalid dateOfBirth.", 400, "VALIDATION_ERROR");
    }

    const gender = assertValidEnum(payload.gender, PATIENT_GENDERS, "gender");
    const bloodGroup =
      typeof payload.bloodGroup === "string" && payload.bloodGroup.trim()
        ? assertValidEnum(payload.bloodGroup.trim(), BLOOD_GROUPS, "bloodGroup")
        : null;

    return this.repository.registerPatient({
      registeredBy: actorUserId,
      fullName,
      dateOfBirth,
      gender,
      phone: typeof payload.phone === "string" ? payload.phone.trim() || null : null,
      email: typeof payload.email === "string" ? payload.email.trim() || null : null,
      address: typeof payload.address === "string" ? payload.address.trim() || null : null,
      bloodGroup,
      allergies:
        typeof payload.allergies === "string" ? payload.allergies.trim() || null : null,
    });
  }

  public listTasks() {
    return this.repository.listTasks();
  }

  public createTask(
    actorUserId: string,
    payload: {
      patientId?: unknown;
      taskTitle?: unknown;
      taskType?: unknown;
      description?: unknown;
      priority?: unknown;
      dueAt?: unknown;
    }
  ) {
    const patientId =
      payload.patientId !== undefined && payload.patientId !== null
        ? assertPositiveId(payload.patientId, "patientId")
        : null;
    const taskTitle = assertNonEmptyText(payload.taskTitle, "taskTitle", 200);
    const taskType = payload.taskType
      ? assertValidEnum(payload.taskType, REGISTRATION_TASK_TYPES, "taskType")
      : "Registration";
    const priority = payload.priority
      ? assertValidEnum(payload.priority, REGISTRATION_TASK_PRIORITIES, "priority")
      : "Medium";
    const dueAt =
      typeof payload.dueAt === "string" && payload.dueAt.trim()
        ? payload.dueAt.trim()
        : null;

    if (dueAt && Number.isNaN(Date.parse(dueAt))) {
      throw new DashboardError("Invalid dueAt timestamp.", 400, "VALIDATION_ERROR");
    }

    return this.repository.createTask({
      assignedTo: actorUserId,
      patientId,
      taskTitle,
      taskType,
      description:
        typeof payload.description === "string" ? payload.description.trim() || null : null,
      priority,
      dueAt,
    });
  }

  public async updateTaskStatus(
    actorUserId: string,
    payload: { taskId?: unknown; status?: unknown }
  ) {
    const taskId = assertPositiveId(payload.taskId, "taskId");
    const status = assertValidEnum(
      payload.status,
      REGISTRATION_TASK_STATUSES,
      "registration task status"
    );
    const updated = await this.repository.updateTaskStatus(taskId, status, actorUserId);
    if (!updated) {
      throw new DashboardError("Registration task not found.", 404, "NOT_FOUND");
    }
    return updated;
  }

  public async deleteTask(taskIdInput: unknown) {
    const taskId = assertPositiveId(taskIdInput, "taskId");
    const deleted = await this.repository.deleteTask(taskId);
    if (!deleted) {
      throw new DashboardError("Registration task not found.", 404, "NOT_FOUND");
    }
    return { deleted: true, taskId };
  }
}
