"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  AdminStaffRecord,
  INITIAL_ADMIN_DEPARTMENTS,
  INITIAL_ADMIN_STAFF,
  StaffAccountStatus,
  StaffRoleOption,
} from "@/lib/mock/adminManagementMockData";
import {
  BuildingDeptIcon,
  CloseXIcon,
  PatientsGroupIcon,
  StethoscopeIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { AdminWorkspaceShell } from "@/presentation/features/dashboards/admin/AdminWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface AdminStaffManagementViewProps {
  user: AuthenticatedUserProfile;
}

interface StaffRoleDefinition {
  name: string;
  description: string;
  isCoreSystemRole: boolean;
}

const INITIAL_ROLE_DEFINITIONS: StaffRoleDefinition[] = [
  {
    name: "Admin",
    description: "Hospital administration, staff/department management, and system settings.",
    isCoreSystemRole: true,
  },
  {
    name: "Doctor",
    description: "Clinical consultations, assigned patient medical records, and schedules.",
    isCoreSystemRole: true,
  },
  {
    name: "Nurse",
    description: "Assigned patient vitals monitoring, nursing tasks, and medication schedules.",
    isCoreSystemRole: true,
  },
  {
    name: "Receptionist",
    description: "Front-desk patient intake, appointments, and emergency dispatch requests.",
    isCoreSystemRole: true,
  },
];

const SUPPORTED_ROLES: StaffRoleOption[] = [
  "Admin",
  "Doctor",
  "Nurse",
  "Receptionist",
];

const DEPARTMENT_OPTIONS = [
  "Hospital Administration",
  ...INITIAL_ADMIN_DEPARTMENTS.map((d) => d.name),
];

interface StaffFormState {
  fullName: string;
  email: string;
  contactNumber: string;
  role: StaffRoleOption;
  department: string;
  shift: string;
}

function getNextEmployeeId(records: AdminStaffRecord[]): string {
  const maxNum = records.reduce((max, rec) => {
    const match = rec.employeeId.match(/\d+/);
    const num = match ? Number.parseInt(match[0], 10) : 1000;
    return Math.max(max, num);
  }, 1000);
  return `EMP-${maxNum + 1}`;
}

export function AdminStaffManagementView({
  user,
}: AdminStaffManagementViewProps) {
  const [staffList, setStaffList] =
    useState<AdminStaffRecord[]>(INITIAL_ADMIN_STAFF);
  const [roleFilter, setRoleFilter] = useState<"All" | StaffRoleOption>("All");
  const [departmentFilter, setDepartmentFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | StaffAccountStatus>(
    "All"
  );
  const [selectedStaff, setSelectedStaff] = useState<AdminStaffRecord | null>(
    null
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<StaffFormState>({
    fullName: "",
    email: "",
    contactNumber: "",
    role: "Doctor",
    department: "Cardiology",
    shift: "Morning (08:00 - 16:00)",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [roles, setRoles] = useState<StaffRoleDefinition[]>(
    INITIAL_ROLE_DEFINITIONS
  );
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDescription, setNewRoleDescription] = useState("");
  const [roleFormError, setRoleFormError] = useState<string | null>(null);

  const nextEmployeeId = useMemo(
    () => getNextEmployeeId(staffList),
    [staffList]
  );

  const summary = useMemo(() => {
    const total = staffList.length;
    const active = staffList.filter((s) => s.status === "Active").length;
    const doctors = staffList.filter((s) => s.role === "Doctor").length;
    const nurses = staffList.filter((s) => s.role === "Nurse").length;
    return { total, active, doctors, nurses };
  }, [staffList]);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      fullName: "",
      email: "",
      contactNumber: "",
      role: "Doctor",
      department: "Cardiology",
      shift: "Morning (08:00 - 16:00)",
    });
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (member: AdminStaffRecord) => {
    setEditingId(member.employeeId);
    setForm({
      fullName: member.fullName,
      email: member.email,
      contactNumber: member.contactNumber,
      role: member.role,
      department: member.department,
      shift: member.shift,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSaveStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.contactNumber.trim()
    ) {
      setFormError("Full name, email address, and contact number are required.");
      return;
    }

    if (editingId) {
      setStaffList((prev) =>
        prev.map((member) =>
          member.employeeId === editingId
            ? {
                ...member,
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                contactNumber: form.contactNumber.trim(),
                role: form.role,
                department: form.department,
                shift: form.shift.trim() || member.shift,
              }
            : member
        )
      );
      setFeedback(`Updated staff account ${editingId} (${form.fullName.trim()}).`);
    } else {
      const created: AdminStaffRecord = {
        employeeId: nextEmployeeId,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        contactNumber: form.contactNumber.trim(),
        role: form.role,
        department: form.department,
        status: "Active",
        joinedDate: new Date().toISOString().slice(0, 10),
        shift: form.shift.trim() || "Day (09:00 - 17:00)",
      };
      setStaffList((prev) => [created, ...prev]);
      setFeedback(`Created staff account ${created.employeeId} for ${created.fullName}.`);
    }

    setFormOpen(false);
  };

  const toggleStatus = (employeeId: string) => {
    setStaffList((prev) =>
      prev.map((member) => {
        if (member.employeeId !== employeeId) return member;
        const nextStatus: StaffAccountStatus =
          member.status === "Active" ? "Inactive" : "Active";
        setFeedback(
          `${member.fullName} (${member.employeeId}) is now ${nextStatus}.`
        );
        return { ...member, status: nextStatus };
      })
    );
  };

  return (
    <AdminWorkspaceShell
      user={user}
      heroHeading="Staff Management"
      heroSubtitle="Manage hospital employees, auto-incremented employee IDs, roles, and department assignments."
      heroStatus={`${summary.active} of ${summary.total} staff accounts active`}
      searchPlaceholder="Search employee ID, name, email, role, or department..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filteredStaff = staffList.filter((member) => {
          const matchesRole = roleFilter === "All" || member.role === roleFilter;
          const matchesDept =
            departmentFilter === "All" || member.department === departmentFilter;
          const matchesStatus =
            statusFilter === "All" || member.status === statusFilter;
          const matchesQuery =
            !q ||
            member.employeeId.toLowerCase().includes(q) ||
            member.fullName.toLowerCase().includes(q) ||
            member.email.toLowerCase().includes(q) ||
            member.role.toLowerCase().includes(q) ||
            member.department.toLowerCase().includes(q);
          return matchesRole && matchesDept && matchesStatus && matchesQuery;
        });

        return (
          <>
            <div className={`${styles.grid4} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Total Staff"
                value={summary.total}
                subtitle={`Next ID: ${nextEmployeeId}`}
                icon={<PatientsGroupIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title="Active Accounts"
                value={summary.active}
                subtitle="Authorized for login"
                icon={<BuildingDeptIcon width={22} height={22} />}
                tone="green"
              />
              <DashboardStatCard
                title="Doctors"
                value={summary.doctors}
                subtitle="Attending physicians"
                icon={<StethoscopeIcon width={22} height={22} />}
                tone="cyan"
              />
              <DashboardStatCard
                title="Nursing Staff"
                value={summary.nurses}
                subtitle="Ward & ICU nursing"
                icon={<PatientsGroupIcon width={22} height={22} />}
                tone="purple"
              />
            </div>

            {feedback && (
              <div
                className={`${styles.feedbackBanner} ${styles.feedbackSuccess}`}
                role="status"
              >
                {feedback}
              </div>
            )}

            <DashboardSection
              title="Hospital Staff Directory"
              subtitle="Supported roles: Admin, Doctor, Nurse, Receptionist."
              headerRight={
                <div className={styles.filterGroup}>
                  <select
                    aria-label="Filter by role"
                    className={styles.filterSelect}
                    value={roleFilter}
                    onChange={(e) =>
                      setRoleFilter(e.target.value as "All" | StaffRoleOption)
                    }
                  >
                    <option value="All">All Roles</option>
                    {SUPPORTED_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by department"
                    className={styles.filterSelect}
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                  >
                    <option value="All">All Departments</option>
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by account status"
                    className={styles.filterSelect}
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(
                        e.target.value as "All" | StaffAccountStatus
                      )
                    }
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>

                  <button
                    type="button"
                    className={styles.secondaryActionBtn}
                    onClick={() => {
                      setRoleFormError(null);
                      setRoleModalOpen(true);
                    }}
                  >
                    + Add Role
                  </button>

                  <button
                    type="button"
                    className={styles.primaryActionBtn}
                    onClick={openAddModal}
                  >
                    + Add Staff Account
                  </button>
                </div>
              }
            >
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Employee ID</th>
                      <th>Employee Name</th>
                      <th>Email & Contact</th>
                      <th>Role</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStaff.length === 0 ? (
                      <tr>
                        <td colSpan={7}>
                          <div className={styles.emptyState}>
                            No staff accounts match the active filters.
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredStaff.map((member) => (
                        <tr key={member.employeeId}>
                          <td>
                            <strong>{member.employeeId}</strong>
                          </td>
                          <td>
                            <div className={styles.listPrimary}>
                              {member.fullName}
                            </div>
                            <div className={styles.listSecondary}>
                              {member.shift}
                            </div>
                          </td>
                          <td>
                            <div className={styles.listPrimary}>{member.email}</div>
                            <div className={styles.listSecondary}>
                              {member.contactNumber}
                            </div>
                          </td>
                          <td>
                            <span className={`${styles.badge} ${styles.badgeBlue}`}>
                              {member.role}
                            </span>
                          </td>
                          <td>{member.department}</td>
                          <td>
                            <span
                              className={`${styles.badge} ${
                                member.status === "Active"
                                  ? styles.badgeGreen
                                  : styles.badgeNeutral
                              }`}
                            >
                              {member.status}
                            </span>
                          </td>
                          <td>
                            <div className={styles.actionRowCompact}>
                              <button
                                type="button"
                                className={styles.tableActionBtn}
                                onClick={() => setSelectedStaff(member)}
                              >
                                Profile
                              </button>
                              <button
                                type="button"
                                className={styles.tableSecondaryBtn}
                                onClick={() => openEditModal(member)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className={
                                  member.status === "Active"
                                    ? styles.tableDangerBtn
                                    : styles.tableActionBtn
                                }
                                onClick={() => toggleStatus(member.employeeId)}
                              >
                                {member.status === "Active"
                                  ? "Deactivate"
                                  : "Activate"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </DashboardSection>

            {selectedStaff && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label="Staff Profile"
                onClick={() => setSelectedStaff(null)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <div>
                      <h3 className={styles.modalTitle}>
                        {selectedStaff.fullName}
                      </h3>
                      <p className={styles.sectionSubtitle}>
                        {selectedStaff.employeeId} · {selectedStaff.role}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close staff profile"
                      onClick={() => setSelectedStaff(null)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <div className={styles.infoGrid2}>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Email Address</div>
                      <div className={styles.infoTileValue}>
                        {selectedStaff.email}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Contact Number</div>
                      <div className={styles.infoTileValue}>
                        {selectedStaff.contactNumber}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Department</div>
                      <div className={styles.infoTileValue}>
                        {selectedStaff.department}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Account Status</div>
                      <div className={styles.infoTileValue}>
                        {selectedStaff.status}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Shift Schedule</div>
                      <div className={styles.infoTileValue}>
                        {selectedStaff.shift}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Joined Date</div>
                      <div className={styles.infoTileValue}>
                        {selectedStaff.joinedDate}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {formOpen && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label={editingId ? "Update Staff Account" : "Add Staff Account"}
                onClick={() => setFormOpen(false)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <div>
                      <h3 className={styles.modalTitle}>
                        {editingId
                          ? `Update Staff (${editingId})`
                          : "Add New Staff Account"}
                      </h3>
                      {!editingId && (
                        <p className={styles.sectionSubtitle}>
                          Auto-generated Employee ID: {nextEmployeeId}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close staff form"
                      onClick={() => setFormOpen(false)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <form onSubmit={handleSaveStaff} className={styles.listStack}>
                    <div className={styles.formGrid2}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Employee ID</label>
                        <input
                          className={styles.formInput}
                          value={editingId ?? nextEmployeeId}
                          readOnly
                          disabled
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Full Name *</label>
                        <input
                          className={styles.formInput}
                          placeholder="e.g. Dr. Sneha Patil"
                          value={form.fullName}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, fullName: e.target.value }))
                          }
                        />
                      </div>
                    </div>

                    <div className={styles.formGrid2}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Email Address *</label>
                        <input
                          type="email"
                          className={styles.formInput}
                          placeholder="name@mediedge.ai"
                          value={form.email}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, email: e.target.value }))
                          }
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Contact Number *</label>
                        <input
                          className={styles.formInput}
                          placeholder="+91 98765 00000"
                          value={form.contactNumber}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              contactNumber: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className={styles.formGrid2}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Assigned Role *</label>
                        <select
                          className={styles.formSelect}
                          value={form.role}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              role: e.target.value as StaffRoleOption,
                            }))
                          }
                        >
                          {SUPPORTED_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Assigned Department *
                        </label>
                        <select
                          className={styles.formSelect}
                          value={form.department}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, department: e.target.value }))
                          }
                        >
                          {DEPARTMENT_OPTIONS.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Shift Schedule</label>
                      <input
                        className={styles.formInput}
                        placeholder="Morning (08:00 - 16:00)"
                        value={form.shift}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, shift: e.target.value }))
                        }
                      />
                    </div>

                    {formError && (
                      <div
                        className={`${styles.feedbackBanner} ${styles.feedbackError}`}
                      >
                        {formError}
                      </div>
                    )}

                    <div className={styles.formActions}>
                      <button
                        type="button"
                        className={styles.secondaryActionBtn}
                        onClick={() => setFormOpen(false)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className={styles.primaryActionBtn}>
                        {editingId ? "Save Changes" : "Create Account"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {roleModalOpen && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label="Manage and Add Staff Roles"
                onClick={() => setRoleModalOpen(false)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <div>
                      <h3 className={styles.modalTitle}>Add & View Roles</h3>
                      <p className={styles.sectionSubtitle}>
                        Frontend role preview — core backend RBAC remains Admin, Doctor, Nurse, and Receptionist.
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close role modal"
                      onClick={() => setRoleModalOpen(false)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const trimmedName = newRoleName.trim();
                      const trimmedDesc = newRoleDescription.trim();
                      if (!trimmedName || !trimmedDesc) {
                        setRoleFormError(
                          "Role name and description are required."
                        );
                        return;
                      }
                      if (trimmedName.toLowerCase().includes("ambulance")) {
                        setRoleFormError(
                          "Ambulance role is deprecated and cannot be added."
                        );
                        return;
                      }
                      if (
                        roles.some(
                          (r) =>
                            r.name.toLowerCase() === trimmedName.toLowerCase()
                        )
                      ) {
                        setRoleFormError(
                          `Role "${trimmedName}" already exists.`
                        );
                        return;
                      }
                      setRoles((prev) => [
                        ...prev,
                        {
                          name: trimmedName,
                          description: trimmedDesc,
                          isCoreSystemRole: false,
                        },
                      ]);
                      setNewRoleName("");
                      setNewRoleDescription("");
                      setRoleFormError(null);
                      setFeedback(
                        `Added UI preview role "${trimmedName}" (frontend mock only).`
                      );
                    }}
                    className={styles.listStack}
                  >
                    <div className={styles.formField}>
                      <label className={styles.formLabel}>New Role Name *</label>
                      <input
                        className={styles.formInput}
                        placeholder="e.g. Lab Technician"
                        value={newRoleName}
                        onChange={(e) => setNewRoleName(e.target.value)}
                      />
                    </div>

                    <div className={styles.formField}>
                      <label className={styles.formLabel}>
                        Role Description *
                      </label>
                      <textarea
                        rows={2}
                        className={styles.formTextarea}
                        placeholder="Describe responsibilities for this role..."
                        value={newRoleDescription}
                        onChange={(e) => setNewRoleDescription(e.target.value)}
                      />
                    </div>

                    {roleFormError && (
                      <div
                        className={`${styles.feedbackBanner} ${styles.feedbackError}`}
                      >
                        {roleFormError}
                      </div>
                    )}

                    <div className={styles.formActions}>
                      <button
                        type="button"
                        className={styles.secondaryActionBtn}
                        onClick={() => setRoleModalOpen(false)}
                      >
                        Close
                      </button>
                      <button type="submit" className={styles.primaryActionBtn}>
                        + Add Role
                      </button>
                    </div>
                  </form>

                  <div>
                    <div
                      className={styles.infoTileLabel}
                      style={{ marginBottom: 8 }}
                    >
                      Available Roles ({roles.length})
                    </div>
                    <div className={styles.listStack}>
                      {roles.map((r) => (
                        <div key={r.name} className={styles.listRow}>
                          <div>
                            <div className={styles.listPrimary}>{r.name}</div>
                            <div className={styles.listSecondary}>
                              {r.description}
                            </div>
                          </div>
                          <span
                            className={`${styles.badge} ${
                              r.isCoreSystemRole
                                ? styles.badgeBlue
                                : styles.badgeAmber
                            }`}
                          >
                            {r.isCoreSystemRole ? "System Role" : "UI Preview"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        );
      }}
    </AdminWorkspaceShell>
  );
}
