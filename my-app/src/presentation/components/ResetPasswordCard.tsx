"use client";

import Link from "next/link";
import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";
import { useResetPasswordForm } from "@/hooks/useResetPasswordForm";
import { PasswordInput } from "@/presentation/components/PasswordInput";
import { PasswordRequirements } from "@/presentation/components/PasswordRequirements";
import { RecoverySuccessModal } from "@/presentation/components/RecoverySuccessModal";
import { ArrowRightIcon } from "@/presentation/components/icons/MediEdgeIcons";
import {
  ArrowLeftIcon,
  LockCircleBadgeIcon,
} from "@/presentation/components/icons/RecoveryIcons";
import styles from "@/presentation/styles/recovery.module.css";

interface ResetPasswordCardProps {
  recoveryToken?: string;
  hasVerifiedSession?: boolean;
  gateway?: IRecoveryGateway;
}

/**
 * White password-reset card with live strength checklist, mismatch guard, and success modal.
 */
export function ResetPasswordCard({
  recoveryToken,
  hasVerifiedSession: initialHasVerifiedSession,
  gateway,
}: ResetPasswordCardProps) {
  const {
    hasVerifiedSession,
    newPassword,
    confirmPassword,
    showNewPassword,
    showConfirmPassword,
    requirements,
    isMismatch,
    newPasswordError,
    confirmPasswordError,
    feedback,
    isSubmitting,
    isSuccessModalOpen,
    handleNewPasswordChange,
    handleConfirmPasswordChange,
    toggleNewPasswordVisibility,
    toggleConfirmPasswordVisibility,
    handleSubmit,
    closeSuccessModal,
  } = useResetPasswordForm({
    recoveryToken,
    hasVerifiedSession: initialHasVerifiedSession,
    gateway,
  });

  const effectiveConfirmError =
    confirmPasswordError ?? (isMismatch ? "Passwords do not match." : null);

  return (
    <>
      <section className={styles.card} aria-labelledby="reset-card-heading">
        <div className={styles.cardCornerAccent} aria-hidden="true" />

        <div className={styles.cardHeader}>
          <LockCircleBadgeIcon className={styles.cardBadgeIcon} />
          <h2 id="reset-card-heading" className={styles.cardTitle}>
            New Password
          </h2>
          <p className={styles.cardSubtitle}>Make it strong and memorable.</p>
        </div>

        {!hasVerifiedSession && (
          <div className={`${styles.statusBanner} ${styles.statusBannerInfo}`} role="status">
            Email verification is required before submitting a password reset.{" "}
            <Link href="/verify-email" className={styles.inlineLink}>
              Verify Email
            </Link>
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <PasswordInput
            label="New Password"
            name="newPassword"
            value={newPassword}
            placeholder="Enter new password"
            autoComplete="new-password"
            showPassword={showNewPassword}
            error={newPasswordError}
            onChange={handleNewPasswordChange}
            onToggleVisibility={toggleNewPasswordVisibility}
          />

          <PasswordInput
            label="Confirm New Password"
            name="confirmPassword"
            value={confirmPassword}
            placeholder="Confirm new password"
            autoComplete="new-password"
            showPassword={showConfirmPassword}
            error={effectiveConfirmError}
            onChange={handleConfirmPasswordChange}
            onToggleVisibility={toggleConfirmPasswordVisibility}
          />

          <PasswordRequirements requirements={requirements} />

          {feedback && (
            <div
              className={`${styles.statusBanner} ${
                feedback.tone === "error"
                  ? styles.statusBannerError
                  : styles.statusBannerInfo
              }`}
              role="status"
              aria-live="polite"
            >
              {feedback.message}
            </div>
          )}

          <button
            type="submit"
            className={styles.primaryButton}
            disabled={isSubmitting}
          >
            <span>{isSubmitting ? "Resetting Password..." : "Reset Password"}</span>
            <ArrowRightIcon className={styles.buttonArrow} />
          </button>
        </form>

        <div className={styles.backLinkWrapper}>
          <Link href="/login" className={styles.backLink}>
            <ArrowLeftIcon className={styles.backArrow} />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </section>

      <RecoverySuccessModal
        isOpen={isSuccessModalOpen}
        onClose={closeSuccessModal}
      />
    </>
  );
}
