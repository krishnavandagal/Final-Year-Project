"use client";

import { useId } from "react";
import Link from "next/link";
import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";
import { useVerifyEmailForm } from "@/hooks/useVerifyEmailForm";
import { OTPInput } from "@/presentation/components/OTPInput";
import { ResendOTP } from "@/presentation/components/ResendOTP";
import { ArrowRightIcon } from "@/presentation/components/icons/MediEdgeIcons";
import {
  ArrowLeftIcon,
  EditPencilIcon,
  EnvelopeCheckBadgeIcon,
} from "@/presentation/components/icons/RecoveryIcons";
import styles from "@/presentation/styles/recovery.module.css";

interface EmailVerificationCardProps {
  initialEmail?: string;
  gateway?: IRecoveryGateway;
}

/**
 * White verification card handling 6-digit OTP entry, dynamic email masking, and resend flow.
 */
export function EmailVerificationCard({
  initialEmail,
  gateway,
}: EmailVerificationCardProps) {
  const otpErrorId = useId();
  const editEmailInputId = useId();

  const {
    email,
    maskedEmail,
    draftEmail,
    setDraftEmail,
    isEditingEmail,
    isRequestingOtp,
    emailError,
    digits,
    otpError,
    secondsLeft,
    formattedCountdown,
    isResending,
    isSubmitting,
    feedback,
    inputRefs,
    handleDigitChange,
    handleDigitKeyDown,
    handleOtpPaste,
    startEditingEmail,
    cancelEditingEmail,
    saveEditedEmail,
    handleResend,
    handleSubmit,
  } = useVerifyEmailForm({ initialEmail, gateway });

  return (
    <section className={styles.card} aria-labelledby="verify-card-heading">
      <div className={styles.cardCornerAccent} aria-hidden="true" />

      <div className={styles.cardHeader}>
        <EnvelopeCheckBadgeIcon className={styles.cardBadgeIcon} />
        <h2 id="verify-card-heading" className={styles.cardTitle}>
          Enter Verification Code
        </h2>

        {!isEditingEmail ? (
          <div className={styles.emailSubtitleRow}>
            <p className={styles.cardSubtitle}>
              {maskedEmail ? (
                <>
                  Code sent to <strong className={styles.maskedEmail}>{maskedEmail}</strong>
                </>
              ) : (
                "Enter your registered email to verify"
              )}
            </p>
            <button
              type="button"
              onClick={startEditingEmail}
              className={styles.editEmailButton}
              aria-label={maskedEmail ? "Edit email address" : "Enter email address"}
              title={maskedEmail ? "Edit email address" : "Enter email address"}
            >
              <EditPencilIcon className={styles.editEmailIcon} />
            </button>
          </div>
        ) : (
          <div className={styles.editEmailPanel}>
            <label htmlFor={editEmailInputId} className={styles.srOnly}>
              Registered email address
            </label>
            <input
              id={editEmailInputId}
              type="email"
              value={draftEmail}
              onChange={(event) => setDraftEmail(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void saveEditedEmail();
                }
              }}
              placeholder="Enter registered email"
              className={styles.editEmailInput}
              aria-invalid={Boolean(emailError)}
            />
            <div className={styles.editEmailActions}>
              <button
                type="button"
                onClick={() => void saveEditedEmail()}
                className={styles.editEmailSave}
                disabled={isRequestingOtp}
              >
                {isRequestingOtp ? "Sending..." : "Continue"}
              </button>
              {email && (
                <button
                  type="button"
                  onClick={cancelEditingEmail}
                  className={styles.editEmailCancel}
                  disabled={isRequestingOtp}
                >
                  Cancel
                </button>
              )}
            </div>
            {emailError && (
              <p className={styles.fieldErrorCentered} role="alert">
                {emailError}
              </p>
            )}
          </div>
        )}
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <OTPInput
          digits={digits}
          error={otpError}
          errorId={otpErrorId}
          inputRefs={inputRefs}
          onDigitChange={handleDigitChange}
          onDigitKeyDown={handleDigitKeyDown}
          onPaste={handleOtpPaste}
        />

        <ResendOTP
          secondsLeft={secondsLeft}
          formattedCountdown={formattedCountdown}
          isResending={isResending}
          onResend={handleResend}
        />

        {feedback && (
          <div
            className={`${styles.statusBanner} ${
              feedback.tone === "error"
                ? styles.statusBannerError
                : feedback.tone === "success"
                  ? styles.statusBannerSuccess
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
          <span>{isSubmitting ? "Verifying..." : "Verify & Continue"}</span>
          <ArrowRightIcon className={styles.buttonArrow} />
        </button>
      </form>

      <div className={styles.orSeparator} aria-hidden="true">
        <span className={styles.orLine} />
        <span className={styles.orText}>or</span>
        <span className={styles.orLine} />
      </div>

      <div className={styles.backLinkWrapper}>
        <Link href="/login" className={styles.backLink}>
          <ArrowLeftIcon className={styles.backArrow} />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </section>
  );
}
