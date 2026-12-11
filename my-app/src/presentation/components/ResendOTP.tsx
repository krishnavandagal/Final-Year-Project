"use client";

import { RefreshIcon } from "@/presentation/components/icons/RecoveryIcons";
import styles from "@/presentation/styles/recovery.module.css";

interface ResendOTPProps {
  secondsLeft: number;
  formattedCountdown: string;
  isResending: boolean;
  onResend: () => void;
}

/**
 * Countdown-guarded resend control preventing repeated OTP requests during cooldown.
 */
export function ResendOTP({
  secondsLeft,
  formattedCountdown,
  isResending,
  onResend,
}: ResendOTPProps) {
  const isDisabled = secondsLeft > 0 || isResending;

  return (
    <div className={styles.resendRow}>
      {secondsLeft > 0 ? (
        <span className={styles.resendCountdown} aria-live="polite">
          <RefreshIcon className={styles.resendIcon} />
          <span>Resend Code in ({formattedCountdown})</span>
        </span>
      ) : (
        <button
          type="button"
          onClick={onResend}
          disabled={isDisabled}
          className={styles.resendButton}
        >
          <RefreshIcon className={styles.resendIcon} />
          <span>{isResending ? "Sending Code..." : "Resend Code"}</span>
        </button>
      )}
    </div>
  );
}
