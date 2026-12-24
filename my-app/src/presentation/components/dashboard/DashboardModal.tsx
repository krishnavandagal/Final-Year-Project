"use client";

import { ReactNode, useEffect } from "react";
import { createPortal } from "react-dom";
import { CloseXIcon } from "@/presentation/components/dashboard/DashboardIcons";
import styles from "@/presentation/styles/dashboard.module.css";

interface DashboardModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  ariaLabel?: string;
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Portal-rendered modal mounted directly on `document.body` so it always
 * sits above the fixed sidebar and sticky header, with Escape-key closing,
 * backdrop click-to-close, body scroll lock, and an internally scrollable body.
 */
export function DashboardModal({
  open,
  title,
  subtitle,
  ariaLabel,
  wide = false,
  onClose,
  children,
}: DashboardModalProps) {
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className={styles.modalBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel ?? title}
      onClick={onClose}
    >
      <div
        className={wide ? styles.modalPanelWide : styles.modalPanel}
        style={
          wide
            ? undefined
            : { padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }
        }
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeaderSticky}>
          <div>
            <h3 className={styles.modalTitle}>{title}</h3>
            {subtitle && <p className={styles.sectionSubtitle}>{subtitle}</p>}
          </div>
          <button
            type="button"
            className={styles.modalCloseBtn}
            aria-label={`Close ${title}`}
            onClick={onClose}
          >
            <CloseXIcon width={16} height={16} />
          </button>
        </div>

        <div className={styles.modalScrollBody}>{children}</div>
      </div>
    </div>,
    document.body
  );
}
