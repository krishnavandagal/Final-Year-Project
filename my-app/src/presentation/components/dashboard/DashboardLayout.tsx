"use client";

import { ReactNode, useCallback, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { createAuthUseCases } from "@/composition/authComposition";
import { DashboardHeader } from "@/presentation/components/dashboard/DashboardHeader";
import { DashboardHero } from "@/presentation/components/dashboard/DashboardHero";
import { DashboardModal } from "@/presentation/components/dashboard/DashboardModal";
import {
  DashboardSidebar,
  SidebarNavItem,
} from "@/presentation/components/dashboard/DashboardSidebar";
import { HeaderNotificationItem } from "@/presentation/components/dashboard/NotificationPanel";
import styles from "@/presentation/styles/dashboard.module.css";

export interface WorkspaceDetailModalState {
  title: string;
  description: string;
  details?: string[];
}

interface DashboardLayoutProps {
  user: AuthenticatedUserProfile;
  navItems: SidebarNavItem[];
  activeNavId: string;
  onSelectNav: (id: string) => void;
  searchPlaceholder?: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  notifications: HeaderNotificationItem[];
  heroHeading: string;
  heroSubtitle: string;
  heroStatus: string;
  heroRightVisual?: ReactNode;
  activeModal: WorkspaceDetailModalState | null;
  onCloseModal: () => void;
  children: ReactNode;
}

/**
 * Unified MediEdge AI dashboard shell shared by all 5 role workspaces.
 */
export function DashboardLayout({
  user,
  navItems,
  activeNavId,
  onSelectNav,
  searchPlaceholder,
  searchQuery,
  onSearchChange,
  notifications,
  heroHeading,
  heroSubtitle,
  heroStatus,
  heroRightVisual,
  activeModal,
  onCloseModal,
  children,
}: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [profileOpenPathname, setProfileOpenPathname] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isProfileMenuOpen = profileOpenPathname === pathname;

  const handleProfileMenuOpenChange = useCallback(
    (open: boolean) => {
      setProfileOpenPathname(open ? pathname : null);
    },
    [pathname]
  );

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setProfileOpenPathname(null);
    try {
      const { authGateway } = createAuthUseCases();
      await authGateway.signOut();
      router.replace("/login");
    } finally {
      setIsLoggingOut(false);
    }
  }, [isLoggingOut, router]);

  const handleBeforeNavigate = useCallback(() => {
    setProfileOpenPathname(null);
  }, []);

  const handleCloseMobile = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const handleOpenMobileMenu = useCallback(() => {
    setProfileOpenPathname(null);
    setIsMobileMenuOpen(true);
  }, []);

  const handleSelectNav = useCallback(
    (id: string) => {
      setProfileOpenPathname(null);
      onSelectNav(id);
    },
    [onSelectNav]
  );

  const handleSelectProfile = useCallback(() => {
    handleSelectNav("profile");
  }, [handleSelectNav]);

  return (
    <div className={styles.shell}>
      <DashboardSidebar
        items={navItems}
        activeId={activeNavId}
        isOpenMobile={isMobileMenuOpen}
        isLoggingOut={isLoggingOut}
        onSelect={handleSelectNav}
        onBeforeNavigate={handleBeforeNavigate}
        onCloseMobile={handleCloseMobile}
        onLogout={handleLogout}
      />

      <div className={styles.mainArea}>
        <DashboardHeader
          user={user}
          searchPlaceholder={searchPlaceholder}
          searchQuery={searchQuery}
          notifications={notifications}
          onSearchChange={onSearchChange}
          onOpenMobileMenu={handleOpenMobileMenu}
          isProfileMenuOpen={isProfileMenuOpen}
          onProfileMenuOpenChange={handleProfileMenuOpenChange}
          onSelectProfile={handleSelectProfile}
          onLogout={handleLogout}
        />

        <DashboardHero
          welcomeHeading={heroHeading}
          subtitle={heroSubtitle}
          statusMessage={heroStatus}
          rightVisual={heroRightVisual}
        />

        <main className={styles.contentBody}>{children}</main>
      </div>

      <DashboardModal
        open={Boolean(activeModal)}
        title={activeModal?.title ?? ""}
        onClose={onCloseModal}
      >
        {activeModal && (
          <>
            <p className={styles.listSecondary} style={{ fontSize: "0.9rem", lineHeight: 1.5 }}>
              {activeModal.description}
            </p>
            {activeModal.details && activeModal.details.length > 0 && (
              <ul className={styles.listStack} style={{ listStyle: "none" }}>
                {activeModal.details.map((detail) => (
                  <li key={detail} className={styles.listRow}>
                    <span className={styles.listPrimary}>{detail}</span>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </DashboardModal>
    </div>
  );
}
