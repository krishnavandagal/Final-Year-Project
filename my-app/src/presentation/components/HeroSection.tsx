import { FeatureHighlights } from "@/presentation/components/FeatureHighlights";
import styles from "@/presentation/styles/login.module.css";

/**
 * Left-column hero messaging introducing MediEdge AI and its local intelligence pillars.
 */
export function HeroSection() {
  return (
    <section className={styles.heroSection} aria-labelledby="login-hero-heading">
      <h1 id="login-hero-heading" className={styles.heroHeading}>
        Smarter Hospital
        <br />
        <span className={styles.heroHighlight}>Operations.</span>
      </h1>

      <p className={styles.heroSubheading}>Powered by Local AI Intelligence.</p>

      <div className={styles.heroDivider} aria-hidden="true" />

      <p className={styles.heroDescription}>
        A unified intelligent platform designed to assist hospital professionals and simplify
        hospital administration.
      </p>

      <FeatureHighlights />
    </section>
  );
}
