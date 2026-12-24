"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { BellIcon } from "@/presentation/components/dashboard/DashboardIcons";
import styles from "@/presentation/styles/dashboard.module.css";

export interface HeaderNotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
}

interface NotificationPanelProps {
  items: HeaderNotificationItem[];
}

/**
 * Interactive notification bell with unread badge and dropdown list.
 * Closes on outside click, Escape key, and route changes.
 */
export function NotificationPanel({ items }: NotificationPanelProps) {
  const pathname = usePathname();
  const [openPathname, setOpenPathname] = useState<string | null>(null);
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bellButtonRef = useRef<HTMLButtonElement | null>(null);

  const isOpen = openPathname === pathname;

  const setOpen = useCallback(
    (next: boolean) => {
      setOpenPathname(next ? pathname : null);
    },
    [pathname]
  );

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        bellButtonRef.current?.focus();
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

  const unreadCount = items.filter((item) => !readIds[item.id]).length;

  const markAllRead = () => {
    const next: Record<string, boolean> = {};
    items.forEach((item) => {
      next[item.id] = true;
    });
    setReadIds(next);
  };

  return (
    <div ref={containerRef} className={styles.popoverAnchor}>
      <button
        ref={bellButtonRef}
        type="button"
        className={styles.bellButton}
        onClick={() => setOpen(!isOpen)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={isOpen}
      >
        <BellIcon className={styles.bellIcon} />
        {unreadCount > 0 && <span className={styles.bellBadge}>{unreadCount}</span>}
      </button>

      {isOpen && (
        <div className={styles.dropdownPanel} role="region" aria-label="Notifications">
          <div className={styles.dropdownHeader}>
            <span className={styles.dropdownTitle}>Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                className={styles.dropdownAction}
                onClick={markAllRead}
              >
                Mark all read
              </button>
            )}
          </div>
          <ul className={styles.notificationList}>
            {items.map((item) => (
              <li key={item.id} className={styles.notificationItem}>
                <div className={styles.notificationItemTitle}>{item.title}</div>
                <div className={styles.notificationItemBody}>
                  {item.description} · {item.time}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
