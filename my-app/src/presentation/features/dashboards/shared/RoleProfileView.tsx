"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { createAuthUseCases } from "@/composition/authComposition";
import {
  BuildingDeptIcon,
  PatientsGroupIcon,
  SettingsGearIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import { DashboardStatCard } from "@/presentation/components/dashboard/DashboardStatCard";
import { ShieldCheckSolidIcon } from "@/presentation/components/icons/MediEdgeIcons";
import { AdminWorkspaceShell } from "@/presentation/features/dashboards/admin/AdminWorkspaceShell";
import { DoctorWorkspaceShell } from "@/presentation/features/dashboards/doctor/DoctorWorkspaceShell";
import { NurseWorkspaceShell } from "@/presentation/features/dashboards/nurse/NurseWorkspaceShell";
import { ReceptionistWorkspaceShell } from "@/presentation/features/dashboards/receptionist/ReceptionistWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface RoleProfileViewProps {
  user: AuthenticatedUserProfile;
  roleVariant: "admin" | "doctor" | "nurse" | "receptionist";
}

export function RoleProfileView({ user, roleVariant }: RoleProfileViewProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [contactNumber, setContactNumber] = useState("+91 98765 43210");
  const [profileMessage, setProfileMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !contactNumber.trim()) {
      setProfileMessage({
        tone: "error",
        text: "Name, email, and contact number are required.",
      });
      return;
    }
    setProfileMessage({
      tone: "success",
      text: "Personal profile details updated successfully.",
    });
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage({
        tone: "error",
        text: "Please complete all password fields.",
      });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordMessage({
        tone: "error",
        text: "New password must be at least 8 characters long.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        tone: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordMessage({
      tone: "success",
      text: "Password updated for this session preview.",
    });
  };

  const handleLogout = async () => {
    await createAuthUseCases().authGateway.signOut();
    router.push("/login");
    router.refresh();
  };

  const content = (
    <>
      <div className={`${styles.grid3} ${styles.overlapRow}`}>
        <DashboardStatCard
          title={user.employeeId}
          subtitle="Employee Identifier"
          icon={<PatientsGroupIcon width={22} height={22} />}
          tone="blue"
        />
        <DashboardStatCard
          title={user.roleName}
          subtitle={`Department: ${user.departmentName}`}
          icon={<BuildingDeptIcon width={22} height={22} />}
          tone="purple"
        />
        <DashboardStatCard
          title={user.isActive ? "Active Account" : "Inactive"}
          subtitle={user.emailVerified ? "Email Verified" : "Verification Pending"}
          icon={<ShieldCheckSolidIcon width={22} height={22} />}
          tone="green"
        />
      </div>

      <div className={styles.grid2}>
        <DashboardSection
          title="Personal & Workspace Details"
          subtitle="Update your permitted contact information. Assigned role is protected by hospital RBAC."
        >
          <form onSubmit={handleSaveProfile} className={styles.listStack}>
            <div className={styles.formGrid2}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Full Name</label>
                <input
                  className={styles.formInput}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Employee ID</label>
                <input
                  className={styles.formInput}
                  value={user.employeeId}
                  readOnly
                  disabled
                />
              </div>
            </div>

            <div className={styles.formGrid2}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Email Address</label>
                <input
                  type="email"
                  className={styles.formInput}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Contact Number</label>
                <input
                  className={styles.formInput}
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.formGrid2}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>
                  Assigned Role (Restricted)
                </label>
                <input
                  className={styles.formInput}
                  value={user.roleName}
                  readOnly
                  disabled
                />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Assigned Department</label>
                <input
                  className={styles.formInput}
                  value={user.departmentName}
                  readOnly
                  disabled
                />
              </div>
            </div>

            {profileMessage && (
              <div
                className={`${styles.feedbackBanner} ${
                  profileMessage.tone === "success"
                    ? styles.feedbackSuccess
                    : styles.feedbackError
                }`}
                role="status"
              >
                {profileMessage.text}
              </div>
            )}

            <div className={styles.formActions}>
              <button type="submit" className={styles.primaryActionBtn}>
                Save Profile Changes
              </button>
            </div>
          </form>
        </DashboardSection>

        <DashboardSection
          title="Account Security & Password"
          subtitle="Manage your password and active session security."
        >
          <form onSubmit={handleChangePassword} className={styles.listStack}>
            <div className={styles.formField}>
              <label className={styles.formLabel}>Current Password</label>
              <input
                type="password"
                className={styles.formInput}
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className={styles.formGrid2}>
              <div className={styles.formField}>
                <label className={styles.formLabel}>New Password</label>
                <input
                  type="password"
                  className={styles.formInput}
                  placeholder="Minimum 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className={styles.formField}>
                <label className={styles.formLabel}>Confirm New Password</label>
                <input
                  type="password"
                  className={styles.formInput}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            {passwordMessage && (
              <div
                className={`${styles.feedbackBanner} ${
                  passwordMessage.tone === "success"
                    ? styles.feedbackSuccess
                    : styles.feedbackError
                }`}
                role="status"
              >
                {passwordMessage.text}
              </div>
            )}

            <div className={styles.subMutedBox}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <ShieldCheckSolidIcon width={16} height={16} style={{ color: "#15803d" }} />
                  <span className={styles.listPrimary}>
                    Account Status: {user.isActive ? "Active & Protected" : "Inactive"}
                  </span>
                </div>
                <span className={`${styles.badge} ${styles.badgeBlue}`}>
                  <SettingsGearIcon width={12} height={12} style={{ marginRight: 4 }} />
                  HttpOnly Session
                </span>
              </div>
            </div>

            <div className={styles.formActions} style={{ justifyContent: "space-between" }}>
              <button
                type="button"
                className={styles.secondaryActionBtn}
                onClick={handleLogout}
              >
                Logout of Workspace
              </button>
              <button type="submit" className={styles.primaryActionBtn}>
                Update Password
              </button>
            </div>
          </form>
        </DashboardSection>
      </div>
    </>
  );

  if (roleVariant === "doctor") {
    return (
      <DoctorWorkspaceShell
        user={user}
        heroHeading="Doctor Profile"
        heroSubtitle="Manage your personal details, account security, and workspace preferences."
        heroStatus={`${user.roleName} · ${user.departmentName}`}
      >
        {() => content}
      </DoctorWorkspaceShell>
    );
  }

  if (roleVariant === "nurse") {
    return (
      <NurseWorkspaceShell
        user={user}
        heroHeading="Nurse Profile"
        heroSubtitle="Manage your personal details, account security, and ward workspace preferences."
        heroStatus={`${user.roleName} · ${user.departmentName}`}
      >
        {() => content}
      </NurseWorkspaceShell>
    );
  }

  if (roleVariant === "receptionist") {
    return (
      <ReceptionistWorkspaceShell
        user={user}
        heroHeading="Receptionist Profile"
        heroSubtitle="Manage your personal details, account security, and front-desk preferences."
        heroStatus={`${user.roleName} · ${user.departmentName}`}
      >
        {() => content}
      </ReceptionistWorkspaceShell>
    );
  }

  return (
    <AdminWorkspaceShell
      user={user}
      heroHeading="Administrator Profile"
      heroSubtitle="Manage your personal details, account security, and workspace preferences."
      heroStatus={`${user.roleName} · ${user.departmentName}`}
    >
      {() => content}
    </AdminWorkspaceShell>
  );
}
