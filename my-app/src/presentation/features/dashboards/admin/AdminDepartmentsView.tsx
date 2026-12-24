"use client";

import { useMemo, useState } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  AdminDepartmentRecord,
  DepartmentStatus,
  INITIAL_ADMIN_DEPARTMENTS,
} from "@/lib/mock/adminManagementMockData";
import {
  BedIcon,
  BuildingDeptIcon,
  CloseXIcon,
  PatientsGroupIcon,
  StethoscopeIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { AdminWorkspaceShell } from "@/presentation/features/dashboards/admin/AdminWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface AdminDepartmentsViewProps {
  user: AuthenticatedUserProfile;
}

interface DepartmentFormState {
  code: string;
  name: string;
  headOfDepartment: string;
  location: string;
  contactExtension: string;
  description: string;
  totalBeds: string;
}

const EMPTY_FORM: DepartmentFormState = {
  code: "",
  name: "",
  headOfDepartment: "",
  location: "",
  contactExtension: "",
  description: "",
  totalBeds: "20",
};

export function AdminDepartmentsView({ user }: AdminDepartmentsViewProps) {
  const [departments, setDepartments] = useState<AdminDepartmentRecord[]>(
    INITIAL_ADMIN_DEPARTMENTS
  );
  const [statusFilter, setStatusFilter] = useState<"All" | DepartmentStatus>("All");
  const [selectedDept, setSelectedDept] =
    useState<AdminDepartmentRecord | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DepartmentFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const summary = useMemo(() => {
    const total = departments.length;
    const active = departments.filter((d) => d.status === "Active").length;
    const doctors = departments.reduce((sum, d) => sum + d.doctorCount, 0);
    const staff = departments.reduce((sum, d) => sum + d.staffCount, 0);
    return { total, active, doctors, staff };
  }, [departments]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (dept: AdminDepartmentRecord) => {
    setEditingId(dept.id);
    setForm({
      code: dept.code,
      name: dept.name,
      headOfDepartment: dept.headOfDepartment,
      location: dept.location,
      contactExtension: dept.contactExtension,
      description: dept.description,
      totalBeds: String(dept.totalBeds),
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSaveDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim() || !form.headOfDepartment.trim()) {
      setFormError("Department code, name, and head of department are required.");
      return;
    }

    const parsedBeds = Math.max(0, Number.parseInt(form.totalBeds, 10) || 0);

    if (editingId) {
      setDepartments((prev) =>
        prev.map((d) =>
          d.id === editingId
            ? {
                ...d,
                code: form.code.trim().toUpperCase(),
                name: form.name.trim(),
                headOfDepartment: form.headOfDepartment.trim(),
                location: form.location.trim() || d.location,
                contactExtension: form.contactExtension.trim() || d.contactExtension,
                description: form.description.trim() || d.description,
                totalBeds: parsedBeds,
              }
            : d
        )
      );
      setFeedback(`Updated department "${form.name.trim()}".`);
    } else {
      const newDept: AdminDepartmentRecord = {
        id: `dept-${Date.now()}`,
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        headOfDepartment: form.headOfDepartment.trim(),
        location: form.location.trim() || "Main Block • Floor 1",
        contactExtension: form.contactExtension.trim() || "Ext. 1000",
        description:
          form.description.trim() ||
          "Newly configured hospital department unit.",
        status: "Active",
        doctorCount: 0,
        staffCount: 0,
        totalBeds: parsedBeds,
        occupiedBeds: 0,
        assignedDoctors: [],
        assignedStaff: [],
      };
      setDepartments((prev) => [newDept, ...prev]);
      setFeedback(`Added new department "${newDept.name}".`);
    }

    setFormOpen(false);
  };

  const toggleDepartmentStatus = (deptId: string) => {
    setDepartments((prev) =>
      prev.map((d) => {
        if (d.id !== deptId) return d;
        const nextStatus: DepartmentStatus =
          d.status === "Active" ? "Inactive" : "Active";
        setFeedback(`Department "${d.name}" marked as ${nextStatus}.`);
        return { ...d, status: nextStatus };
      })
    );
  };

  return (
    <AdminWorkspaceShell
      user={user}
      heroHeading="Department Management"
      heroSubtitle="Manage hospital departments, capacity, assigned doctors, and operational status."
      heroStatus={`${summary.active} of ${summary.total} departments active`}
      searchPlaceholder="Search department code, name, head, or location..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = departments.filter((d) => {
          const matchesStatus =
            statusFilter === "All" || d.status === statusFilter;
          const matchesQuery =
            !q ||
            d.name.toLowerCase().includes(q) ||
            d.code.toLowerCase().includes(q) ||
            d.headOfDepartment.toLowerCase().includes(q) ||
            d.location.toLowerCase().includes(q);
          return matchesStatus && matchesQuery;
        });

        return (
          <>
            <div className={`${styles.grid4} ${styles.overlapRow}`}>
              <DashboardStatCard
                title="Total Departments"
                value={summary.total}
                subtitle={`${summary.active} active · ${summary.total - summary.active} inactive`}
                icon={<BuildingDeptIcon width={22} height={22} />}
                tone="blue"
              />
              <DashboardStatCard
                title="Active Units"
                value={summary.active}
                subtitle="Operational hospital wings"
                icon={<BedIcon width={22} height={22} />}
                tone="green"
              />
              <DashboardStatCard
                title="Assigned Doctors"
                value={summary.doctors}
                subtitle="Across all departments"
                icon={<StethoscopeIcon width={22} height={22} />}
                tone="cyan"
              />
              <DashboardStatCard
                title="Support Staff"
                value={summary.staff}
                subtitle="Nurses & coordinators"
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
              title="Hospital Departments"
              subtitle="Create, update, activate/deactivate departments and inspect assigned teams."
              headerRight={
                <div className={styles.filterGroup}>
                  <select
                    aria-label="Filter by department status"
                    className={styles.filterSelect}
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as "All" | DepartmentStatus)
                    }
                  >
                    <option value="All">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                  <button
                    type="button"
                    className={styles.primaryActionBtn}
                    onClick={openAddModal}
                  >
                    + Add Department
                  </button>
                </div>
              }
            >
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Department</th>
                      <th>Head of Dept</th>
                      <th>Location</th>
                      <th>Doctors</th>
                      <th>Staff</th>
                      <th>Beds</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((dept) => (
                      <tr key={dept.id}>
                        <td>
                          <strong>{dept.code}</strong>
                        </td>
                        <td>
                          <div className={styles.listPrimary}>{dept.name}</div>
                          <div className={styles.listSecondary}>
                            {dept.contactExtension}
                          </div>
                        </td>
                        <td>{dept.headOfDepartment}</td>
                        <td>{dept.location}</td>
                        <td>{dept.doctorCount}</td>
                        <td>{dept.staffCount}</td>
                        <td>
                          {dept.occupiedBeds} / {dept.totalBeds}
                        </td>
                        <td>
                          <span
                            className={`${styles.badge} ${
                              dept.status === "Active"
                                ? styles.badgeGreen
                                : styles.badgeNeutral
                            }`}
                          >
                            {dept.status}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actionRowCompact}>
                            <button
                              type="button"
                              className={styles.tableActionBtn}
                              onClick={() => setSelectedDept(dept)}
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              className={styles.tableSecondaryBtn}
                              onClick={() => openEditModal(dept)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className={
                                dept.status === "Active"
                                  ? styles.tableDangerBtn
                                  : styles.tableActionBtn
                              }
                              onClick={() => toggleDepartmentStatus(dept.id)}
                            >
                              {dept.status === "Active" ? "Deactivate" : "Activate"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DashboardSection>

            {selectedDept && (
              <div
                className={styles.modalBackdrop}
                role="dialog"
                aria-modal="true"
                aria-label="Department Details"
                onClick={() => setSelectedDept(null)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <div>
                      <h3 className={styles.modalTitle}>
                        {selectedDept.name} ({selectedDept.code})
                      </h3>
                      <p className={styles.sectionSubtitle}>
                        {selectedDept.location} · {selectedDept.contactExtension}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close department details"
                      onClick={() => setSelectedDept(null)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <p className={styles.modalText}>{selectedDept.description}</p>

                  <div className={styles.infoGrid2}>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Head of Department</div>
                      <div className={styles.infoTileValue}>
                        {selectedDept.headOfDepartment}
                      </div>
                    </div>
                    <div className={styles.infoTile}>
                      <div className={styles.infoTileLabel}>Bed Occupancy</div>
                      <div className={styles.infoTileValue}>
                        {selectedDept.occupiedBeds} occupied /{" "}
                        {selectedDept.totalBeds} total
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className={styles.sectionTitle} style={{ fontSize: "0.95rem", marginBottom: 8 }}>
                      Assigned Doctors ({selectedDept.assignedDoctors.length})
                    </h4>
                    <div className={styles.listStack}>
                      {selectedDept.assignedDoctors.length === 0 ? (
                        <div className={styles.emptyState}>
                          No doctors listed for this unit yet.
                        </div>
                      ) : (
                        selectedDept.assignedDoctors.map((doc) => (
                          <div key={doc.employeeId} className={styles.listRow}>
                            <div>
                              <div className={styles.listPrimary}>{doc.fullName}</div>
                              <div className={styles.listSecondary}>
                                {doc.employeeId} · {doc.designation}
                              </div>
                            </div>
                            <span className={`${styles.badge} ${styles.badgeBlue}`}>
                              {doc.role}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className={styles.sectionTitle} style={{ fontSize: "0.95rem", marginBottom: 8 }}>
                      Assigned Staff ({selectedDept.assignedStaff.length})
                    </h4>
                    <div className={styles.listStack}>
                      {selectedDept.assignedStaff.length === 0 ? (
                        <div className={styles.emptyState}>
                          No support staff listed for this unit yet.
                        </div>
                      ) : (
                        selectedDept.assignedStaff.map((member) => (
                          <div key={member.employeeId} className={styles.listRow}>
                            <div>
                              <div className={styles.listPrimary}>
                                {member.fullName}
                              </div>
                              <div className={styles.listSecondary}>
                                {member.employeeId} · {member.designation}
                              </div>
                            </div>
                            <span className={`${styles.badge} ${styles.badgeGreen}`}>
                              {member.role}
                            </span>
                          </div>
                        ))
                      )}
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
                aria-label={editingId ? "Edit Department" : "Add Department"}
                onClick={() => setFormOpen(false)}
              >
                <div
                  className={styles.modalPanel}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={styles.modalHeader}>
                    <h3 className={styles.modalTitle}>
                      {editingId ? "Update Department" : "Add New Department"}
                    </h3>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Close department form"
                      onClick={() => setFormOpen(false)}
                    >
                      <CloseXIcon width={16} height={16} />
                    </button>
                  </div>

                  <form onSubmit={handleSaveDepartment} className={styles.listStack}>
                    <div className={styles.formGrid2}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Department Code *</label>
                        <input
                          className={styles.formInput}
                          placeholder="e.g. CARD-01"
                          value={form.code}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, code: e.target.value }))
                          }
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Department Name *</label>
                        <input
                          className={styles.formInput}
                          placeholder="e.g. Cardiology"
                          value={form.name}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, name: e.target.value }))
                          }
                        />
                      </div>
                    </div>

                    <div className={styles.formGrid2}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Head of Department *
                        </label>
                        <input
                          className={styles.formInput}
                          placeholder="e.g. Dr. Arvind Sharma"
                          value={form.headOfDepartment}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              headOfDepartment: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Total Beds</label>
                        <input
                          type="number"
                          min={0}
                          className={styles.formInput}
                          value={form.totalBeds}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, totalBeds: e.target.value }))
                          }
                        />
                      </div>
                    </div>

                    <div className={styles.formGrid2}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Location</label>
                        <input
                          className={styles.formInput}
                          placeholder="Block A • Floor 2"
                          value={form.location}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, location: e.target.value }))
                          }
                        />
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>
                          Contact Extension
                        </label>
                        <input
                          className={styles.formInput}
                          placeholder="Ext. 2104"
                          value={form.contactExtension}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              contactExtension: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className={styles.formField}>
                      <label className={styles.formLabel}>Description</label>
                      <textarea
                        className={styles.formTextarea}
                        rows={3}
                        placeholder="Department clinical scope and operational summary..."
                        value={form.description}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, description: e.target.value }))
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
                        {editingId ? "Save Changes" : "Create Department"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        );
      }}
    </AdminWorkspaceShell>
  );
}
