"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "@/presentation/components/icons/MediEdgeIcons";
import { SuccessCheckCircleIcon } from "@/presentation/components/icons/RecoveryIcons";
import styles from "@/presentation/styles/recovery.module.css";

interface RecoverySuccessModalProps {
  isOpen: boolean;
  onClose?: () => void;
}

/**
 * Centered accessible modal displayed only after confirmed backend password reset.
 */
export function RecoverySuccessModal({
  isOpen,
  onClose,
}: RecoverySuccessModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const actionRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    actionRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && onClose) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <div className={styles.modalCard}>
        <SuccessCheckCircleIcon className={styles.modalSuccessIcon} />
        <h2 id={titleId} className={styles.modalTitle}>
          Password Updated Successfully!
        </h2>
        <p id={descriptionId} className={styles.modalDescription}>
          Your password has been changed successfully. Your MediEdge AI account is now
          secured with your new password.
        </p>

        <Link
          ref={actionRef}
          href="/login"
          className={styles.primaryButton}
        >
          <span>Back to Sign In</span>
          <ArrowRightIcon className={styles.buttonArrow} />
        </Link>
      </div>
    </div>
  );
}
