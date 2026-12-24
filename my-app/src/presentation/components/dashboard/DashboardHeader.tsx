"use client";

import { memo } from "react";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import {
  MenuHamburgerIcon,
  SearchMagnifierIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import {
  HeaderNotificationItem,
  NotificationPanel,
} from "@/presentation/components/dashboard/NotificationPanel";
import { UserProfileMenu } from "@/presentation/components/dashboard/UserProfileMenu";
import styles from "@/presentation/styles/dashboard.module.css";

interface DashboardHeaderProps {
  user: AuthenticatedUserProfile;
  searchPlaceholder?: string;
  searchQuery: string;
  notifications: HeaderNotificationItem[];
  onSearchChange: (value: string) => void;
  onOpenMobileMenu: () => void;
  isProfileMenuOpen: boolean;
  onProfileMenuOpenChange: (open: boolean) => void;
  onSelectProfile?: () => void;
  onLogout: () => void;
}

/**
 * Reusable top bar with search input, notification bell, and profile avatar menu.
 */
export const DashboardHeader = memo(function DashboardHeader({
  user,
  searchPlaceholder = "Search anything...",
  searchQuery,
  notifications,
  onSearchChange,
  onOpenMobileMenu,
  isProfileMenuOpen,
  onProfileMenuOpenChange,
  onSelectProfile,
  onLogout,
}: DashboardHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        <button
          type="button"
          className={styles.menuToggleBtn}
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <MenuHamburgerIcon className={styles.navIcon} />
        </button>

        <div className={styles.searchBox}>
          <SearchMagnifierIcon className={styles.searchIcon} />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            className={styles.searchInput}
            aria-label={searchPlaceholder}
          />
        </div>
      </div>

      <div className={styles.headerRight}>
        <NotificationPanel items={notifications} />
        <UserProfileMenu
          user={user}
          isOpen={isProfileMenuOpen}
          onOpenChange={onProfileMenuOpenChange}
          onSelectProfile={onSelectProfile}
          onLogout={onLogout}
        />
      </div>
    </header>
  );
});
