import { memo, ReactNode } from "react";
import {
  CheckSolidCircleIcon,
  EcgPulseLineIcon,
  PulseMiniIcon,
} from "@/presentation/components/dashboard/DashboardIcons";
import styles from "@/presentation/styles/dashboard.module.css";

interface DashboardHeroProps {
  welcomeHeading: string;
  subtitle: string;
  statusMessage: string;
  rightVisual?: ReactNode;
}

/**
 * Reusable upper hero banner featuring the hospital backdrop solely in this region.
 */
export const DashboardHero = memo(function DashboardHero({
  welcomeHeading,
  subtitle,
  statusMessage,
  rightVisual,
}: DashboardHeroProps) {
  return (
    <section className={styles.heroBanner} aria-labelledby="dashboard-hero-heading">
      <div className={styles.heroOverlay} aria-hidden="true" />

      <div className={styles.heroContent}>
        <div className={styles.heroTitleRow}>
          <h1 id="dashboard-hero-heading" className={styles.heroTitle}>
            {welcomeHeading}
          </h1>
          <EcgPulseLineIcon className={styles.heroEcg} />
        </div>

        <p className={styles.heroSubtitle}>{subtitle}</p>

        <div className={styles.statusPill} role="status">
          <PulseMiniIcon className={styles.statusPulseIcon} />
          <span>{statusMessage}</span>
          <CheckSolidCircleIcon className={styles.statusCheckIcon} />
        </div>
      </div>

      {rightVisual && <div className={styles.heroVisualSlot}>{rightVisual}</div>}
    </section>
  );
});
