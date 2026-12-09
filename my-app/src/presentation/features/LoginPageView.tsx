import { BrandHeader } from "@/presentation/components/BrandHeader";
import { HeroSection } from "@/presentation/components/HeroSection";
import { LoginCard } from "@/presentation/components/LoginCard";
import styles from "@/presentation/styles/login.module.css";

/**
 * Full-page MediEdge AI login presentation layout over the hospital backdrop.
 */
export function LoginPageView() {
  return (
    <div className={styles.pageRoot}>
      <div className={styles.pageOverlay} aria-hidden="true" />
      <div className={styles.pageContainer}>
        <BrandHeader />
        <main className={styles.mainContent}>
          <HeroSection />
          <div className={styles.cardColumn}>
            <LoginCard />
          </div>
        </main>
      </div>
    </div>
  );
}
