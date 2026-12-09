import { MediEdgeLogoIcon } from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/login.module.css";

/**
 * Top navigation header displaying the MediEdge AI brand mark and platform pillars.
 */
export function BrandHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <MediEdgeLogoIcon className={styles.brandLogo} />
        <span className={styles.brandName}>MediEdge AI</span>
      </div>

      <div className={styles.pillars} aria-label="Platform values">
        <span>Smart</span>
        <span className={styles.pillarDot} aria-hidden="true" />
        <span>Secure</span>
        <span className={styles.pillarDot} aria-hidden="true" />
        <span>Local</span>
      </div>
    </header>
  );
}
