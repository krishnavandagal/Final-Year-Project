"use client";

import { ReactNode, useCallback, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { createAuthUseCases } from "@/composition/authComposition";
import { DashboardHeader } from "@/presentation/components/dashboard/DashboardHeader";
import { DashboardHero } from "@/presentation/components/dashboard/DashboardHero";
import {
  DashboardSidebar,
  SidebarNavItem,
} from "@/presentation/components/dashboard/DashboardSidebar";
import { CloseXIcon } from "@/presentation/components/dashboard/DashboardIcons";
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

  const isProfileMenuOpen = profileOpenPathname === pathname;

  const handleProfileMenuOpenChange = useCallback(
    (open: boolean) => {
      setProfileOpenPathname(open ? pathname : null);
    },
    [pathname]
  );

  const handleLogout = useCallback(async () => {
    setProfileOpenPathname(null);
    const { authGateway } = createAuthUseCases();
    await authGateway.signOut();
    router.push("/login");
    router.refresh();
  }, [router]);

  const handleSelectNav = useCallback(
    (id: string) => {
      setProfileOpenPathname(null);
      onSelectNav(id);
    },
    [onSelectNav]
  );

  return (
    <div className={styles.shell}>
      <DashboardSidebar
        items={navItems}
        activeId={activeNavId}
        isOpenMobile={isMobileMenuOpen}
        onSelect={handleSelectNav}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      <div className={styles.mainArea}>
        <DashboardHeader
          user={user}
          searchPlaceholder={searchPlaceholder}
          searchQuery={searchQuery}
          notifications={notifications}
          onSearchChange={onSearchChange}
          onOpenMobileMenu={() => {
            setProfileOpenPathname(null);
            setIsMobileMenuOpen(true);
          }}
          isProfileMenuOpen={isProfileMenuOpen}
          onProfileMenuOpenChange={handleProfileMenuOpenChange}
          onSelectProfile={() => handleSelectNav("profile")}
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

      {activeModal && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="workspace-modal-title"
        >
          <div className={styles.modalPanel}>
            <div className={styles.modalHeader}>
              <h3 id="workspace-modal-title" className={styles.sectionTitle}>
                {activeModal.title}
              </h3>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={onCloseModal}
                aria-label="Close dialog"
              >
                <CloseXIcon width={16} height={16} />
              </button>
            </div>
            <p className={styles.listSecondary} style={{ fontSize: "0.9rem", lineHeight: 1.5 }}>
              {activeModal.description}
            </p>
            {activeModal.details && activeModal.details.length > 0 && (
              <ul className={styles.listStack} style={{ marginTop: "14px", listStyle: "none" }}>
                {activeModal.details.map((detail) => (
                  <li key={detail} className={styles.listRow}>
                    <span className={styles.listPrimary}>{detail}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
