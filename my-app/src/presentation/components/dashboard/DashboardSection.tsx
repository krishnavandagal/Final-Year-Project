import { ReactNode } from "react";
import { ArrowRightIcon } from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/dashboard.module.css";

interface DashboardSectionProps {
  title: string;
  subtitle?: string;
  badgeCount?: number;
  actionLabel?: string;
  onAction?: () => void;
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Reusable section container with optional count badge and View All action.
 */
export function DashboardSection({
  title,
  subtitle,
  badgeCount,
  actionLabel,
  onAction,
  headerRight,
  children,
  className = "",
}: DashboardSectionProps) {
  return (
    <section className={`${styles.card} ${className}`}>
      <div className={styles.sectionHeaderRow}>
        <div className={styles.sectionTitleGroup}>
          <h2 className={styles.sectionTitle}>{title}</h2>
          {typeof badgeCount === "number" && badgeCount > 0 && (
            <span className={styles.countPill}>{badgeCount}</span>
          )}
        </div>

        {headerRight}

        {actionLabel && onAction && (
          <button type="button" className={styles.viewAllBtn} onClick={onAction}>
            <span>{actionLabel}</span>
            <ArrowRightIcon width={14} height={14} />
          </button>
        )}
      </div>
      {subtitle && <p className={styles.sectionSubtitle}>{subtitle}</p>}
      {children}
    </section>
  );
}
