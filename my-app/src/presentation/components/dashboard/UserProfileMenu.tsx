"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AuthenticatedUserProfile } from "@/domain/entities/AuthUser";
import { LogoutExitIcon } from "@/presentation/components/dashboard/DashboardIcons";
import { UserOutlineIcon } from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/dashboard.module.css";

interface UserProfileMenuProps {
  user: AuthenticatedUserProfile;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelectProfile?: () => void;
  onLogout: () => void;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ME";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Interactive profile avatar button with user details dropdown and logout trigger.
 * Closes on outside click, Escape key, route changes, and menu actions.
 */
export function UserProfileMenu({
  user,
  isOpen: controlledIsOpen,
  onOpenChange,
  onSelectProfile,
  onLogout,
}: UserProfileMenuProps) {
  const pathname = usePathname();
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const avatarButtonRef = useRef<HTMLButtonElement | null>(null);

  const isControlled = typeof controlledIsOpen === "boolean";
  const isOpen = isControlled ? controlledIsOpen : openPathname === pathname;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setOpenPathname(next ? pathname : null);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange, pathname]
  );

  // Close on outside click or Escape key press when open.
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        avatarButtonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, setOpen]);

  const initials = getInitials(user.fullName);

  return (
    <div ref={containerRef} className={styles.popoverAnchor}>
      <button
        ref={avatarButtonRef}
        type="button"
        className={styles.avatarButton}
        onClick={() => setOpen(!isOpen)}
        aria-label={`Open profile menu for ${user.fullName}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        {initials}
      </button>

      {isOpen && (
        <div className={styles.dropdownPanel} role="menu" aria-label="User profile menu">
          <div className={styles.profileMeta}>
            <div className={styles.profileName}>{user.fullName}</div>
            <div className={styles.profileRole}>
              {user.roleName} · {user.departmentName}
            </div>
            <div className={styles.profileSub}>
              {user.employeeId} · {user.email}
            </div>
          </div>

          {onSelectProfile && (
            <button
              type="button"
              className={styles.profileMenuBtn}
              onClick={() => {
                setOpen(false);
                onSelectProfile();
              }}
              role="menuitem"
            >
              <UserOutlineIcon className={styles.navIcon} />
              <span>View Profile</span>
            </button>
          )}

          <button
            type="button"
            className={`${styles.profileMenuBtn} ${styles.profileLogoutBtn}`}
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            role="menuitem"
          >
            <LogoutExitIcon className={styles.navIcon} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}
