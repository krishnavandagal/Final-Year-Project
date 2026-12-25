"use client";

import { memo, ReactNode } from "react";
import Link from "next/link";
import { CloseXIcon, LogoutExitIcon } from "@/presentation/components/dashboard/DashboardIcons";
import { MediEdgeLogoIcon } from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/dashboard.module.css";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  placement?: "main" | "footer";
  href?: string;
}

interface DashboardSidebarProps {
  items: SidebarNavItem[];
  activeId: string;
  isOpenMobile: boolean;
  isLoggingOut?: boolean;
  onSelect: (id: string) => void;
  onBeforeNavigate?: () => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}

/**
 * Reusable dark navy MediEdge AI sidebar adapting navigation items to the user's role.
 */
export const DashboardSidebar = memo(function DashboardSidebar({
  items,
  activeId,
  isOpenMobile,
  isLoggingOut = false,
  onSelect,
  onBeforeNavigate,
  onCloseMobile,
  onLogout,
}: DashboardSidebarProps) {
  const mainItems = items.filter((item) => item.placement !== "footer");
  const footerItems = items.filter((item) => item.placement === "footer");

  const renderNavItem = (item: SidebarNavItem) => {
    const isActive = item.id === activeId;
    const className = `${styles.navItem} ${isActive ? styles.navItemActive : ""}`;

    if (item.href) {
      return (
        <Link
          key={item.id}
          href={item.href}
          className={className}
          onClick={() => {
            onBeforeNavigate?.();
            onCloseMobile();
          }}
          aria-current={isActive ? "page" : undefined}
        >
          <span className={styles.navIcon}>{item.icon}</span>
          <span>{item.label}</span>
        </Link>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        className={className}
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
  };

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
          {mainItems.map(renderNavItem)}
        </nav>

        <div className={styles.sidebarFooter}>
          {footerItems.map(renderNavItem)}

          <button
            type="button"
            className={styles.navItem}
            onClick={onLogout}
            disabled={isLoggingOut}
          >
            <span className={styles.navIcon}>
              <LogoutExitIcon className={styles.navIcon} />
            </span>
            <span>{isLoggingOut ? "Signing out..." : "Logout"}</span>
          </button>
        </div>
      </aside>
    </>
  );
});
