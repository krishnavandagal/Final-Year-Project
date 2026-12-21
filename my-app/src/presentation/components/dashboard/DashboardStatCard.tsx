import { ReactNode } from "react";
import { ArrowRightIcon } from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/dashboard.module.css";

export type CardTone = "blue" | "cyan" | "green" | "purple" | "red" | "amber";

const TONE_CLASS_MAP: Record<CardTone, string> = {
  blue: styles.toneBlue,
  cyan: styles.toneCyan,
  green: styles.toneGreen,
  purple: styles.tonePurple,
  red: styles.toneRed,
  amber: styles.toneAmber,
};

interface DashboardStatCardProps {
  title: string;
  subtitle?: string;
  value?: string | number;
  icon: ReactNode;
  tone: CardTone;
  layout?: "horizontal" | "vertical";
  showArrow?: boolean;
  onClick?: () => void;
}

/**
 * Reusable metric / quick-access summary card across all five dashboards.
 */
export function DashboardStatCard({
  title,
  subtitle,
  value,
  icon,
  tone,
  layout = "horizontal",
  showArrow = false,
  onClick,
}: DashboardStatCardProps) {
  const toneClass = TONE_CLASS_MAP[tone];

  if (layout === "vertical") {
    return (
      <div className={styles.statCardVertical}>
        <div className={`${styles.iconCircle} ${styles.iconCircleSm} ${toneClass}`}>
          {icon}
        </div>
        {value !== undefined && <div className={styles.statValue}>{value}</div>}
        <div className={styles.statLabel}>{title}</div>
      </div>
    );
  }

  const content = (
    <>
      <div className={styles.statCardLeft}>
        <div className={`${styles.iconCircle} ${toneClass}`}>{icon}</div>
        <div>
          {value !== undefined ? (
            <>
              <div className={styles.statValue}>{value}</div>
              <div className={styles.statLabel}>{title}</div>
            </>
          ) : (
            <>
              <div className={styles.statTitle}>{title}</div>
              {subtitle && <div className={styles.statLabel}>{subtitle}</div>}
            </>
          )}
        </div>
      </div>
      {showArrow && (
        <span className={styles.arrowCircleBtn} aria-hidden="true">
          <ArrowRightIcon className={styles.backArrow} width={15} height={15} />
        </span>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${styles.statCard} ${styles.statCardInteractive}`}
        style={{ width: "100%", textAlign: "left", fontFamily: "inherit" }}
      >
        {content}
      </button>
    );
  }

  return <div className={styles.statCard}>{content}</div>;
}
