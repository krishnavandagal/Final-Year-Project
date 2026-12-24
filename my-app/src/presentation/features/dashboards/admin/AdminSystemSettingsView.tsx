"use client";

import { useState } from "react";
import Image from "next/image";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  AdminSystemSettingsState,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_SYSTEM_ACTIVITY,
  INITIAL_SYSTEM_SETTINGS,
  RolePermissionMatrixItem,
  SystemActivityLogItem,
} from "@/lib/mock/adminManagementMockData";
import {
  BellIcon,
  BuildingDeptIcon,
  ChartBarsIcon,
  PatientsGroupIcon,
  SettingsGearIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import { DashboardSection } from "@/presentation/components/dashboard/DashboardSection";
import {
  MediEdgeLogoIcon,
  ShieldCheckSolidIcon,
} from "@/presentation/components/icons/MediEdgeIcons";
import { AdminWorkspaceShell } from "@/presentation/features/dashboards/admin/AdminWorkspaceShell";
import styles from "@/presentation/styles/dashboard.module.css";

interface AdminSystemSettingsViewProps {
  user: AuthenticatedUserProfile;
}

type SettingsTabId =
  | "general"
  | "notifications"
  | "security"
  | "permissions"
  | "activity";

function ToggleControl({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`${styles.toggleSwitch} ${checked ? styles.toggleSwitchOn : ""}`}
      onClick={onToggle}
    >
      <span className={styles.toggleThumb} />
    </button>
  );
}

export function AdminSystemSettingsView({ user }: AdminSystemSettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTabId>("general");
  const [settings, setSettings] = useState<AdminSystemSettingsState>(
    INITIAL_SYSTEM_SETTINGS
  );
  const [permissions, setPermissions] = useState<RolePermissionMatrixItem[]>(
    INITIAL_ROLE_PERMISSIONS
  );
  const [activities, setActivities] = useState<SystemActivityLogItem[]>(
    INITIAL_SYSTEM_ACTIVITY
  );
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const recordActivity = (
    title: string,
    detail: string,
    category: SystemActivityLogItem["category"]
  ) => {
    const nowLabel = new Date().toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        title,
        detail,
        actor: user.fullName,
        timestamp: nowLabel,
        category,
      },
      ...prev,
    ]);
    setSettings((prev) => ({
      ...prev,
      hospitalInfo: {
        ...prev.hospitalInfo,
        lastUpdated: nowLabel,
      },
    }));
  };

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    recordActivity(
      "General & Hospital settings saved",
      `Updated preferences (${settings.applicationSettings.language}, ${settings.applicationSettings.timezone}).`,
      "Configuration"
    );
    setSaveMessage("General and hospital configuration settings saved.");
  };

  const handleSaveNotifications = () => {
    recordActivity(
      "Notification preferences updated",
      `Email: ${settings.notificationSettings.enableEmailNotifications ? "On" : "Off"}, SMS: ${settings.notificationSettings.enableSmsNotifications ? "On" : "Off"}.`,
      "Configuration"
    );
    setSaveMessage("Notification preferences saved.");
  };

  const handleSaveSecurity = () => {
    recordActivity(
      "Security policy updated",
      `Session timeout: ${settings.securitySettings.sessionTimeout}, Password expiry: ${settings.securitySettings.passwordExpiry}.`,
      "Security"
    );
    setSaveMessage("Security policy settings saved.");
  };

  const togglePermission = (
    role: RolePermissionMatrixItem["role"],
    key: keyof RolePermissionMatrixItem["permissions"]
  ) => {
    setPermissions((prev) =>
      prev.map((item) => {
        if (item.role !== role) return item;
        return {
          ...item,
          permissions: {
            ...item.permissions,
            [key]: !item.permissions[key],
          },
        };
      })
    );
    setSaveMessage(`Updated ${role} permission matrix.`);
  };

  return (
    <AdminWorkspaceShell
      user={user}
      heroHeading="System Settings"
      heroSubtitle="Manage hospital application configurations, preferences, security, and role permissions."
      heroStatus="All Systems Operational"
      searchPlaceholder="Search settings or system activity..."
    >
      {({ searchQuery }) => {
        const q = searchQuery.trim().toLowerCase();
        const filteredActivities = activities.filter(
          (a) =>
            !q ||
            a.title.toLowerCase().includes(q) ||
            a.detail.toLowerCase().includes(q) ||
            a.category.toLowerCase().includes(q)
        );

        return (
          <>
            {/* Top Summary Row: Hospital Information + Quick Settings */}
            <div className={`${styles.equalHeightGrid2} ${styles.overlapRow}`}>
              <DashboardSection
                title="Hospital Information"
                className={styles.equalHeightCard}
              >
                <div
                  style={{
                    display: "flex",
                    gap: 18,
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                    <Image
                      src="/images/mediedge-hospital-bg.png"
                      alt="MediEdge Hospital Building"
                      width={148}
                      height={98}
                      style={{
                        objectFit: "cover",
                        borderRadius: 12,
                        border: "1px solid #d9e7f6",
                      }}
                    />
                    <div className={styles.listStack} style={{ gap: 4 }}>
                      <div style={{ fontSize: "1.08rem", fontWeight: 700, color: "#0f2d5c" }}>
                        {settings.hospitalInfo.hospitalName}
                      </div>
                      <div className={styles.listSecondary}>
                        {settings.hospitalInfo.tagline}
                      </div>
                      <div className={styles.listSecondary}>
                        {settings.hospitalInfo.address}
                      </div>
                      <div className={styles.listSecondary}>
                        {settings.hospitalInfo.contactNumber} ·{" "}
                        {settings.hospitalInfo.emailAddress}
                      </div>
                    </div>
                  </div>

                  <div className={styles.listStack} style={{ gap: 8 }}>
                    <span className={`${styles.badge} ${styles.badgeGreen}`}>
                      <ShieldCheckSolidIcon width={14} height={14} style={{ marginRight: 5 }} />
                      All Systems Operational
                    </span>
                    <div className={styles.listSecondary}>
                      Last Updated: {settings.hospitalInfo.lastUpdated}
                    </div>
                    <button
                      type="button"
                      className={styles.secondaryActionBtn}
                      onClick={() => setActiveTab("general")}
                    >
                      Update Information
                    </button>
                  </div>
                </div>
              </DashboardSection>

              <DashboardSection
                title="Quick Settings"
                className={styles.equalHeightCard}
              >
                <div className={styles.grid2}>
                  <button
                    type="button"
                    className={styles.selectableCard}
                    onClick={() => setActiveTab("notifications")}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className={`${styles.iconCircle} ${styles.iconCircleSm} ${styles.tonePurple}`}>
                        <BellIcon width={16} height={16} />
                      </span>
                      <span className={styles.listPrimary}>Notification Settings</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={styles.selectableCard}
                    onClick={() => setActiveTab("security")}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className={`${styles.iconCircle} ${styles.iconCircleSm} ${styles.toneCyan}`}>
                        <ShieldCheckSolidIcon width={16} height={16} />
                      </span>
                      <span className={styles.listPrimary}>Security Settings</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={styles.selectableCard}
                    onClick={() => setActiveTab("permissions")}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className={`${styles.iconCircle} ${styles.iconCircleSm} ${styles.toneBlue}`}>
                        <PatientsGroupIcon width={16} height={16} />
                      </span>
                      <span className={styles.listPrimary}>Access Permissions</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    className={styles.selectableCard}
                    onClick={() => setActiveTab("general")}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className={`${styles.iconCircle} ${styles.iconCircleSm} ${styles.toneGreen}`}>
                        <SettingsGearIcon width={16} height={16} />
                      </span>
                      <span className={styles.listPrimary}>Application Settings</span>
                    </div>
                  </button>
                </div>
              </DashboardSection>
            </div>

            {saveMessage && (
              <div
                className={`${styles.feedbackBanner} ${styles.feedbackSuccess}`}
                role="status"
              >
                {saveMessage}
              </div>
            )}

            {/* Tab Bar */}
            <div className={styles.tabBar} role="tablist" aria-label="System Settings Sections">
              {(
                [
                  { id: "general", label: "General Settings", icon: <SettingsGearIcon width={15} height={15} /> },
                  { id: "notifications", label: "Notifications", icon: <BellIcon width={15} height={15} /> },
                  { id: "security", label: "Security", icon: <ShieldCheckSolidIcon width={15} height={15} /> },
                  { id: "permissions", label: "Permissions", icon: <PatientsGroupIcon width={15} height={15} /> },
                  { id: "activity", label: "System Activity", icon: <ChartBarsIcon width={15} height={15} /> },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`${styles.tabBtn} ${
                    activeTab === tab.id ? styles.tabBtnActive : ""
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {activeTab === "general" && (
              <form onSubmit={handleSaveGeneral} className={styles.listStack} style={{ gap: 20 }}>
                <div className={styles.grid2}>
                  <DashboardSection title="Application Settings">
                    <div className={styles.listStack}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Application Name</label>
                        <input
                          className={styles.formInput}
                          value={settings.applicationSettings.applicationName}
                          onChange={(e) =>
                            setSettings((p) => ({
                              ...p,
                              applicationSettings: {
                                ...p.applicationSettings,
                                applicationName: e.target.value,
                              },
                            }))
                          }
                        />
                      </div>

                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Default Dashboard</label>
                        <select
                          className={styles.formSelect}
                          value={settings.applicationSettings.defaultDashboard}
                          onChange={(e) =>
                            setSettings((p) => ({
                              ...p,
                              applicationSettings: {
                                ...p.applicationSettings,
                                defaultDashboard: e.target
                                  .value as AdminSystemSettingsState["applicationSettings"]["defaultDashboard"],
                              },
                            }))
                          }
                        >
                          <option value="Admin Dashboard">Admin Dashboard</option>
                          <option value="Role-Based Default">Role-Based Default</option>
                        </select>
                      </div>

                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Language</label>
                        <select
                          className={styles.formSelect}
                          value={settings.applicationSettings.language}
                          onChange={(e) =>
                            setSettings((p) => ({
                              ...p,
                              applicationSettings: {
                                ...p.applicationSettings,
                                language: e.target
                                  .value as AdminSystemSettingsState["applicationSettings"]["language"],
                              },
                            }))
                          }
                        >
                          <option value="English (US)">English (US)</option>
                          <option value="English (UK)">English (UK)</option>
                          <option value="Hindi">Hindi</option>
                        </select>
                      </div>

                      <div className={styles.formGrid2}>
                        <div className={styles.formField}>
                          <label className={styles.formLabel}>Timezone</label>
                          <select
                            className={styles.formSelect}
                            value={settings.applicationSettings.timezone}
                            onChange={(e) =>
                              setSettings((p) => ({
                                ...p,
                                applicationSettings: {
                                  ...p.applicationSettings,
                                  timezone: e.target
                                    .value as AdminSystemSettingsState["applicationSettings"]["timezone"],
                                },
                              }))
                            }
                          >
                            <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                            <option value="UTC">UTC</option>
                            <option value="America/New_York (EST)">America/New_York (EST)</option>
                          </select>
                        </div>

                        <div className={styles.formField}>
                          <label className={styles.formLabel}>Date Format</label>
                          <select
                            className={styles.formSelect}
                            value={settings.applicationSettings.dateFormat}
                            onChange={(e) =>
                              setSettings((p) => ({
                                ...p,
                                applicationSettings: {
                                  ...p.applicationSettings,
                                  dateFormat: e.target
                                    .value as AdminSystemSettingsState["applicationSettings"]["dateFormat"],
                                },
                              }))
                            }
                          >
                            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                          </select>
                        </div>
                      </div>

                      <div className={styles.formActions}>
                        <button type="submit" className={styles.primaryActionBtn}>
                          Save Changes
                        </button>
                      </div>
                    </div>
                  </DashboardSection>

                  <DashboardSection title="Hospital Configuration">
                    <div className={styles.listStack}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Hospital Name</label>
                        <input
                          className={styles.formInput}
                          value={settings.hospitalInfo.hospitalName}
                          onChange={(e) =>
                            setSettings((p) => ({
                              ...p,
                              hospitalInfo: {
                                ...p.hospitalInfo,
                                hospitalName: e.target.value,
                              },
                            }))
                          }
                        />
                      </div>

                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Address</label>
                        <textarea
                          rows={2}
                          className={styles.formTextarea}
                          value={settings.hospitalInfo.address}
                          onChange={(e) =>
                            setSettings((p) => ({
                              ...p,
                              hospitalInfo: {
                                ...p.hospitalInfo,
                                address: e.target.value,
                              },
                            }))
                          }
                        />
                      </div>

                      <div className={styles.formGrid2}>
                        <div className={styles.formField}>
                          <label className={styles.formLabel}>Contact Number</label>
                          <input
                            className={styles.formInput}
                            value={settings.hospitalInfo.contactNumber}
                            onChange={(e) =>
                              setSettings((p) => ({
                                ...p,
                                hospitalInfo: {
                                  ...p.hospitalInfo,
                                  contactNumber: e.target.value,
                                },
                              }))
                            }
                          />
                        </div>
                        <div className={styles.formField}>
                          <label className={styles.formLabel}>Email Address</label>
                          <input
                            type="email"
                            className={styles.formInput}
                            value={settings.hospitalInfo.emailAddress}
                            onChange={(e) =>
                              setSettings((p) => ({
                                ...p,
                                hospitalInfo: {
                                  ...p.hospitalInfo,
                                  emailAddress: e.target.value,
                                },
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div className={styles.subMutedBox}>
                        <div className={styles.infoTileLabel} style={{ marginBottom: 8 }}>
                          Hospital Brand Identity
                        </div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                          <div style={{ background: "#0b2447", padding: "8px 14px", borderRadius: 10, display: "inline-flex", alignItems: "center", gap: 8, color: "#ffffff", fontWeight: 700 }}>
                            <MediEdgeLogoIcon width={26} height={26} />
                            <span>MediEdge AI</span>
                          </div>
                          <span className={styles.listSecondary}>
                            Reg. Code: {settings.hospitalInfo.registrationCode}
                          </span>
                        </div>
                      </div>
                    </div>
                  </DashboardSection>
                </div>

                {/* Bottom 3-Column Summary Cards */}
                <div className={styles.grid3Equal}>
                  <DashboardSection title="System Preferences">
                    <div className={styles.toggleRow}>
                      <span className={styles.listPrimary}>Enable Email Notifications</span>
                      <ToggleControl
                        checked={settings.notificationSettings.enableEmailNotifications}
                        label="Enable Email Notifications"
                        onToggle={() =>
                          setSettings((p) => ({
                            ...p,
                            notificationSettings: {
                              ...p.notificationSettings,
                              enableEmailNotifications:
                                !p.notificationSettings.enableEmailNotifications,
                            },
                          }))
                        }
                      />
                    </div>
                    <div className={styles.toggleRow}>
                      <span className={styles.listPrimary}>Enable SMS Notifications</span>
                      <ToggleControl
                        checked={settings.notificationSettings.enableSmsNotifications}
                        label="Enable SMS Notifications"
                        onToggle={() =>
                          setSettings((p) => ({
                            ...p,
                            notificationSettings: {
                              ...p.notificationSettings,
                              enableSmsNotifications:
                                !p.notificationSettings.enableSmsNotifications,
                            },
                          }))
                        }
                      />
                    </div>
                    <div className={styles.toggleRow}>
                      <span className={styles.listPrimary}>Auto Backup</span>
                      <ToggleControl
                        checked={settings.notificationSettings.autoBackup}
                        label="Auto Backup"
                        onToggle={() =>
                          setSettings((p) => ({
                            ...p,
                            notificationSettings: {
                              ...p.notificationSettings,
                              autoBackup: !p.notificationSettings.autoBackup,
                            },
                          }))
                        }
                      />
                    </div>
                  </DashboardSection>

                  <DashboardSection title="Security Settings">
                    <div className={styles.listStack}>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Session Timeout</label>
                        <select
                          className={styles.formSelect}
                          value={settings.securitySettings.sessionTimeout}
                          onChange={(e) =>
                            setSettings((p) => ({
                              ...p,
                              securitySettings: {
                                ...p.securitySettings,
                                sessionTimeout: e.target
                                  .value as AdminSystemSettingsState["securitySettings"]["sessionTimeout"],
                              },
                            }))
                          }
                        >
                          <option value="30 Minutes">30 Minutes</option>
                          <option value="2 Hours">2 Hours</option>
                          <option value="8 Hours">8 Hours</option>
                          <option value="24 Hours">24 Hours</option>
                        </select>
                      </div>
                      <div className={styles.formField}>
                        <label className={styles.formLabel}>Password Expiry</label>
                        <select
                          className={styles.formSelect}
                          value={settings.securitySettings.passwordExpiry}
                          onChange={(e) =>
                            setSettings((p) => ({
                              ...p,
                              securitySettings: {
                                ...p.securitySettings,
                                passwordExpiry: e.target
                                  .value as AdminSystemSettingsState["securitySettings"]["passwordExpiry"],
                              },
                            }))
                          }
                        >
                          <option value="30 Days">30 Days</option>
                          <option value="60 Days">60 Days</option>
                          <option value="90 Days">90 Days</option>
                          <option value="180 Days">180 Days</option>
                        </select>
                      </div>
                    </div>
                  </DashboardSection>

                  <DashboardSection title="System Information">
                    <div className={styles.listStack}>
                      <div className={styles.listRow}>
                        <span className={styles.listSecondary}>Application Version</span>
                        <span className={styles.listPrimary}>v1.0.0</span>
                      </div>
                      <div className={styles.listRow}>
                        <span className={styles.listSecondary}>Database Version</span>
                        <span className={styles.listPrimary}>PostgreSQL 16.1</span>
                      </div>
                      <div className={styles.listRow}>
                        <span className={styles.listSecondary}>Last Backup</span>
                        <span className={styles.listPrimary}>22 Dec 2026, 02:00 PM</span>
                      </div>
                    </div>
                  </DashboardSection>
                </div>
              </form>
            )}

            {activeTab === "notifications" && (
              <DashboardSection
                title="Notification Settings"
                subtitle="Configure email, SMS, and critical hospital alert delivery channels."
              >
                <div className={styles.listStack}>
                  {(
                    [
                      {
                        key: "enableEmailNotifications",
                        title: "Email Notifications",
                        desc: "Send account updates, password resets, and operational digests via email.",
                      },
                      {
                        key: "enableSmsNotifications",
                        title: "SMS Notifications",
                        desc: "Dispatch urgent shift alerts and emergency notices to on-call staff.",
                      },
                      {
                        key: "criticalSystemAlerts",
                        title: "Critical System Alerts",
                        desc: "Immediate banner and header notifications for service or database warnings.",
                      },
                      {
                        key: "autoBackup",
                        title: "Automated Daily Backup Alerts",
                        desc: "Notify administrators upon completion of nightly PostgreSQL snapshots.",
                      },
                      {
                        key: "dailyAuditDigest",
                        title: "Daily Audit Summary Digest",
                        desc: "Compile end-of-day role permission and staff login summary.",
                      },
                    ] as const
                  ).map((item) => (
                    <div key={item.key} className={styles.toggleRow}>
                      <div>
                        <div className={styles.listPrimary}>{item.title}</div>
                        <div className={styles.listSecondary}>{item.desc}</div>
                      </div>
                      <ToggleControl
                        checked={settings.notificationSettings[item.key]}
                        label={item.title}
                        onToggle={() =>
                          setSettings((p) => ({
                            ...p,
                            notificationSettings: {
                              ...p.notificationSettings,
                              [item.key]: !p.notificationSettings[item.key],
                            },
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
                <div className={styles.formActions}>
                  <button
                    type="button"
                    className={styles.primaryActionBtn}
                    onClick={handleSaveNotifications}
                  >
                    Save Notification Preferences
                  </button>
                </div>
              </DashboardSection>
            )}

            {activeTab === "security" && (
              <DashboardSection
                title="Security Settings"
                subtitle="Configure session timeouts, password rotation, and authentication auditing."
              >
                <div className={styles.formGrid2}>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Session Timeout</label>
                    <select
                      className={styles.formSelect}
                      value={settings.securitySettings.sessionTimeout}
                      onChange={(e) =>
                        setSettings((p) => ({
                          ...p,
                          securitySettings: {
                            ...p.securitySettings,
                            sessionTimeout: e.target
                              .value as AdminSystemSettingsState["securitySettings"]["sessionTimeout"],
                          },
                        }))
                      }
                    >
                      <option value="30 Minutes">30 Minutes</option>
                      <option value="2 Hours">2 Hours</option>
                      <option value="8 Hours">8 Hours</option>
                      <option value="24 Hours">24 Hours</option>
                    </select>
                  </div>

                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Password Expiry Policy</label>
                    <select
                      className={styles.formSelect}
                      value={settings.securitySettings.passwordExpiry}
                      onChange={(e) =>
                        setSettings((p) => ({
                          ...p,
                          securitySettings: {
                            ...p.securitySettings,
                            passwordExpiry: e.target
                              .value as AdminSystemSettingsState["securitySettings"]["passwordExpiry"],
                          },
                        }))
                      }
                    >
                      <option value="30 Days">30 Days</option>
                      <option value="60 Days">60 Days</option>
                      <option value="90 Days">90 Days</option>
                      <option value="180 Days">180 Days</option>
                    </select>
                  </div>

                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Minimum Password Length</label>
                    <select
                      className={styles.formSelect}
                      value={settings.securitySettings.minPasswordLength}
                      onChange={(e) =>
                        setSettings((p) => ({
                          ...p,
                          securitySettings: {
                            ...p.securitySettings,
                            minPasswordLength: e.target
                              .value as AdminSystemSettingsState["securitySettings"]["minPasswordLength"],
                          },
                        }))
                      }
                    >
                      <option value="8 Characters">8 Characters</option>
                      <option value="10 Characters">10 Characters</option>
                      <option value="12 Characters">12 Characters</option>
                    </select>
                  </div>
                </div>

                <div className={styles.toggleRow}>
                  <div>
                    <div className={styles.listPrimary}>
                      Enforce Strong Password Complexity
                    </div>
                    <div className={styles.listSecondary}>
                      Require uppercase, lowercase, numeric, and special characters.
                    </div>
                  </div>
                  <ToggleControl
                    checked={settings.securitySettings.enforceStrongPasswords}
                    label="Enforce Strong Password Complexity"
                    onToggle={() =>
                      setSettings((p) => ({
                        ...p,
                        securitySettings: {
                          ...p.securitySettings,
                          enforceStrongPasswords:
                            !p.securitySettings.enforceStrongPasswords,
                        },
                      }))
                    }
                  />
                </div>

                <div className={styles.toggleRow}>
                  <div>
                    <div className={styles.listPrimary}>
                      Audit Authentication Attempts
                    </div>
                    <div className={styles.listSecondary}>
                      Record login, OTP verification, and password reset events.
                    </div>
                  </div>
                  <ToggleControl
                    checked={settings.securitySettings.auditLoginAttempts}
                    label="Audit Authentication Attempts"
                    onToggle={() =>
                      setSettings((p) => ({
                        ...p,
                        securitySettings: {
                          ...p.securitySettings,
                          auditLoginAttempts:
                            !p.securitySettings.auditLoginAttempts,
                        },
                      }))
                    }
                  />
                </div>

                <div className={styles.formActions}>
                  <button
                    type="button"
                    className={styles.primaryActionBtn}
                    onClick={handleSaveSecurity}
                  >
                    Save Security Policy
                  </button>
                </div>
              </DashboardSection>
            )}

            {activeTab === "permissions" && (
              <DashboardSection
                title="Role-Based Access Permissions"
                subtitle="Configure module permissions for the four active hospital roles (Admin, Doctor, Nurse, Receptionist)."
              >
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Role</th>
                        <th>Patients</th>
                        <th>Clinical Notes</th>
                        <th>Staff</th>
                        <th>Departments</th>
                        <th>Settings</th>
                        <th>AI Chatbot</th>
                        <th>AI Copilot</th>
                      </tr>
                    </thead>
                    <tbody>
                      {permissions.map((row) => (
                        <tr key={row.role}>
                          <td>
                            <div className={styles.listPrimary}>{row.role}</div>
                            <div className={styles.listSecondary}>{row.description}</div>
                          </td>
                          {(
                            [
                              "managePatients",
                              "manageClinicalNotes",
                              "manageStaff",
                              "manageDepartments",
                              "manageSystemSettings",
                              "useAiChatbot",
                              "useAiCopilot",
                            ] as const
                          ).map((permKey) => (
                            <td key={permKey}>
                              <ToggleControl
                                checked={row.permissions[permKey]}
                                label={`${row.role} ${permKey}`}
                                onToggle={() => togglePermission(row.role, permKey)}
                              />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </DashboardSection>
            )}

            {activeTab === "activity" && (
              <DashboardSection
                title="System Activity & Audit Log"
                subtitle="Recent configuration updates, security changes, and system health status."
                headerRight={
                  <span className={`${styles.badge} ${styles.badgeGreen}`}>
                    <BuildingDeptIcon width={13} height={13} style={{ marginRight: 5 }} />
                    System Healthy
                  </span>
                }
              >
                <div className={styles.listStack}>
                  {filteredActivities.map((item) => (
                    <div key={item.id} className={styles.listRow}>
                      <div>
                        <div className={styles.listPrimary}>{item.title}</div>
                        <div className={styles.listSecondary}>
                          {item.detail} · By {item.actor}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span className={`${styles.badge} ${styles.badgeBlue}`}>
                          {item.category}
                        </span>
                        <span className={styles.listTime}>{item.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </DashboardSection>
            )}
          </>
        );
      }}
    </AdminWorkspaceShell>
  );
}
