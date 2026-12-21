import { ReactNode } from "react";
import { CardTone } from "@/presentation/components/dashboard/DashboardStatCard";
import styles from "@/presentation/styles/dashboard.module.css";

const TONE_CLASS_MAP: Record<CardTone, string> = {
  blue: styles.toneBlue,
  cyan: styles.toneCyan,
  green: styles.toneGreen,
  purple: styles.tonePurple,
  red: styles.toneRed,
  amber: styles.toneAmber,
};

interface DashboardFeatureCardProps {
  label: string;
  icon: ReactNode;
  tone: CardTone;
  onClick?: () => void;
}

/**
 * Compact quick-action or department tile used inside dashboard sections.
 */
export function DashboardFeatureCard({
  label,
  icon,
  tone,
  onClick,
}: DashboardFeatureCardProps) {
  return (
    <button type="button" className={styles.featureTile} onClick={onClick}>
      <span className={`${styles.iconCircle} ${styles.iconCircleSm} ${TONE_CLASS_MAP[tone]}`}>
        {icon}
      </span>
      <span>{label}</span>
    </button>
  );
}
