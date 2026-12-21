"use client";

import { useState } from "react";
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
 */
export function NotificationPanel({ items }: NotificationPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});

  const unreadCount = items.filter((item) => !readIds[item.id]).length;

  const markAllRead = () => {
    const next: Record<string, boolean> = {};
    items.forEach((item) => {
      next[item.id] = true;
    });
    setReadIds(next);
  };

  return (
    <div className={styles.popoverAnchor}>
      <button
        type="button"
        className={styles.bellButton}
        onClick={() => setIsOpen((prev) => !prev)}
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
