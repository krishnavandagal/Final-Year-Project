"use client";

import { ReactNode } from "react";
import { CloseXIcon, LogoutExitIcon } from "@/presentation/components/dashboard/DashboardIcons";
import { MediEdgeLogoIcon } from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/dashboard.module.css";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  placement?: "main" | "footer";
}

interface DashboardSidebarProps {
  items: SidebarNavItem[];
  activeId: string;
  isOpenMobile: boolean;
  onSelect: (id: string) => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

/**
 * Reusable dark navy MediEdge AI sidebar adapting navigation items to the user's role.
 */
export function DashboardSidebar({
  items,
  activeId,
  isOpenMobile,
  onSelect,
  onCloseMobile,
  onLogout,
}: DashboardSidebarProps) {
  const mainItems = items.filter((item) => item.placement !== "footer");
  const footerItems = items.filter((item) => item.placement === "footer");

  return (
    <>
      {isOpenMobile && (
        <div
          className={styles.sidebarBackdrop}
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`${styles.sidebar} ${isOpenMobile ? styles.sidebarOpen : ""}`}
        aria-label="Workspace navigation"
      >
        <div className={styles.sidebarTopRow}>
          <div className={styles.sidebarBrand}>
            <MediEdgeLogoIcon className={styles.sidebarLogo} />
            <span className={styles.sidebarBrandText}>MediEdge AI</span>
          </div>

          <button
            type="button"
            className={styles.sidebarCloseBtn}
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <CloseXIcon className={styles.navIcon} />
          </button>
        </div>

        <nav className={styles.sidebarNav}>
          {mainItems.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
                onClick={() => {
                  onSelect(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? "page" : undefined}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          {footerItems.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
                onClick={() => {
                  onSelect(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? "page" : undefined}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            className={styles.navItem}
            onClick={onLogout}
          >
            <span className={styles.navIcon}>
              <LogoutExitIcon className={styles.navIcon} />
            </span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
