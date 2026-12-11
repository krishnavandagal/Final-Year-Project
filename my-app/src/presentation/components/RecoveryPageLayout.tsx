import { ReactNode } from "react";
import { BrandHeader } from "@/presentation/components/BrandHeader";
import styles from "@/presentation/styles/recovery.module.css";

interface RecoveryPageLayoutProps {
  leftContent: ReactNode;
  rightContent: ReactNode;
}

/**
 * Shared full-screen hospital backdrop and two-column layout for recovery pages.
 */
export function RecoveryPageLayout({
  leftContent,
  rightContent,
}: RecoveryPageLayoutProps) {
  return (
    <div className={styles.pageRoot}>
      <div className={styles.pageOverlay} aria-hidden="true" />
      <div className={styles.pageContainer}>
        <BrandHeader />
        <main className={styles.mainContent}>
          <div className={styles.leftColumn}>{leftContent}</div>
          <div className={styles.rightColumn}>{rightContent}</div>
        </main>
      </div>
    </div>
  );
}
