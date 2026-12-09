"use client";

import { ClipboardEvent, KeyboardEvent, MutableRefObject } from "react";
import styles from "@/presentation/styles/recovery.module.css";

interface OTPInputProps {
  digits: string[];
  error: string | null;
  errorId: string;
  inputRefs: MutableRefObject<Array<HTMLInputElement | null>>;
  onDigitChange: (index: number, value: string) => void;
  onDigitKeyDown: (index: number, event: KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (index: number, event: ClipboardEvent<HTMLInputElement>) => void;
}

/**
 * Six-box numeric OTP input supporting auto-advance, backspace navigation, and paste.
 */
export function OTPInput({
  digits,
  error,
  errorId,
  inputRefs,
  onDigitChange,
  onDigitKeyDown,
  onPaste,
}: OTPInputProps) {
  return (
    <div className={styles.otpContainer}>
      <div
        className={styles.otpGrid}
        role="group"
        aria-label="6-digit email verification code"
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={6}
            value={digit}
            onChange={(event) => onDigitChange(index, event.target.value)}
            onKeyDown={(event) => onDigitKeyDown(index, event)}
            onPaste={(event) => onPaste(index, event)}
            className={`${styles.otpBox} ${error ? styles.otpBoxError : ""}`}
            aria-label={`Verification code digit ${index + 1} of ${digits.length}`}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
          />
        ))}
      </div>

      {error && (
        <p id={errorId} className={styles.fieldErrorCentered} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
