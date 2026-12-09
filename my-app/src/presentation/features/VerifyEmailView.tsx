"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { EmailVerificationCard } from "@/presentation/components/EmailVerificationCard";
import { RecoveryPageLayout } from "@/presentation/components/RecoveryPageLayout";
import { ShieldCheckFeatureIcon } from "@/presentation/components/icons/MediEdgeIcons";
import { GlowingEnvelopeIllustration } from "@/presentation/components/icons/RecoveryIcons";
import styles from "@/presentation/styles/recovery.module.css";

function VerifyEmailCardWithParams() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") ?? undefined;
  return <EmailVerificationCard initialEmail={initialEmail} />;
}

/**
 * Full-page Verify Email layout matching MediEdge AI design system.
 */
export function VerifyEmailView() {
  const leftContent = (
    <section className={styles.heroSection} aria-labelledby="verify-hero-heading">
      <div className={styles.illustrationWrap}>
        <GlowingEnvelopeIllustration className={styles.heroIllustration} />
      </div>

      <h1 id="verify-hero-heading" className={styles.heroHeading}>
        Verify Your <span className={styles.heroHighlight}>Email</span>
      </h1>

      <p className={styles.heroSubtitle}>Let&apos;s confirm it&apos;s really you.</p>

      <p className={styles.heroDescription}>
        We&apos;ve sent a verification code to your registered email address.
      </p>

      <div className={styles.heroUnderline} aria-hidden="true" />

      <div className={styles.securityNoticeBox}>
        <span className={styles.securityNoticeIconWrap} aria-hidden="true">
          <ShieldCheckFeatureIcon className={styles.securityNoticeIcon} />
        </span>
        <p className={styles.securityNoticeText}>
          This helps us keep your account secure and protected.
        </p>
      </div>
    </section>
  );

  const rightContent = (
    <Suspense fallback={<EmailVerificationCard />}>
      <VerifyEmailCardWithParams />
    </Suspense>
  );

  return <RecoveryPageLayout leftContent={leftContent} rightContent={rightContent} />;
}
