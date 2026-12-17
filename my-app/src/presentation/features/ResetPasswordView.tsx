"use client";

import { ReactNode, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { RecoveryPageLayout } from "@/presentation/components/RecoveryPageLayout";
import { ResetPasswordCard } from "@/presentation/components/ResetPasswordCard";
import { ShieldCheckFeatureIcon } from "@/presentation/components/icons/MediEdgeIcons";
import {
  GlowingShieldLockIllustration,
  HeartPulseOutlineIcon,
  LockFilledIcon,
} from "@/presentation/components/icons/RecoveryIcons";
import styles from "@/presentation/styles/recovery.module.css";

interface ResetFeatureItem {
  id: string;
  lines: string[];
  icon: ReactNode;
}

const RESET_FEATURES: ResetFeatureItem[] = [
  {
    id: "strong-security",
    lines: ["Strong", "Security"],
    icon: <LockFilledIcon className={styles.featureSvg} />,
  },
  {
    id: "data-privacy",
    lines: ["Data Privacy"],
    icon: <ShieldCheckFeatureIcon className={styles.featureSvg} />,
  },
  {
    id: "trusted-healthcare",
    lines: ["Trusted", "Healthcare"],
    icon: <HeartPulseOutlineIcon className={styles.featureSvg} />,
  },
];

interface ResetPasswordViewProps {
  hasVerifiedSession?: boolean;
}

function ResetPasswordCardWithParams({
  hasVerifiedSession,
}: ResetPasswordViewProps) {
  const searchParams = useSearchParams();
  const recoveryToken = searchParams.get("token") ?? undefined;
  return (
    <ResetPasswordCard
      recoveryToken={recoveryToken}
      hasVerifiedSession={hasVerifiedSession}
    />
  );
}

/**
 * Full-page Reset Password layout matching MediEdge AI design system.
 */
export function ResetPasswordView({
  hasVerifiedSession = false,
}: ResetPasswordViewProps) {
  const leftContent = (
    <section className={styles.heroSection} aria-labelledby="reset-hero-heading">
      <div className={styles.illustrationWrap}>
        <GlowingShieldLockIllustration className={styles.heroIllustrationShield} />
      </div>

      <h1 id="reset-hero-heading" className={styles.heroHeading}>
        Create <span className={styles.heroHighlight}>New Password</span>
      </h1>

      <p className={styles.heroDescriptionLarge}>
        Choose a strong password to secure your hospital workspace.
      </p>

      <ul className={styles.featureList} aria-label="Security highlights">
        {RESET_FEATURES.map((item, index) => (
          <li key={item.id} className={styles.featureListItem}>
            {index > 0 && <span className={styles.featureDivider} aria-hidden="true" />}
            <div className={styles.featureItem}>
              <div className={styles.featureIconCircle}>{item.icon}</div>
              <span className={styles.featureLabel}>
                {item.lines.map((line) => (
                  <span key={line} className={styles.featureLabelLine}>
                    {line}
                  </span>
                ))}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );

  const rightContent = (
    <Suspense fallback={<ResetPasswordCard hasVerifiedSession={hasVerifiedSession} />}>
      <ResetPasswordCardWithParams hasVerifiedSession={hasVerifiedSession} />
    </Suspense>
  );

  return <RecoveryPageLayout leftContent={leftContent} rightContent={rightContent} />;
}
