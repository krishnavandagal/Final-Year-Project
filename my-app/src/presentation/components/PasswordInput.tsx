"use client";

import { ChangeEvent, useId } from "react";
import {
  EyeIcon,
  EyeOffIcon,
  LockOutlineIcon,
} from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/recovery.module.css";

interface PasswordInputProps {
  label: string;
  name: string;
  value: string;
  placeholder: string;
  autoComplete: string;
  showPassword: boolean;
  error: string | null;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onToggleVisibility: () => void;
}

/**
 * Reusable password input with lock prefix icon, visibility toggle, and error feedback.
 */
export function PasswordInput({
  label,
  name,
  value,
  placeholder,
  autoComplete,
  showPassword,
  error,
  onChange,
  onToggleVisibility,
}: PasswordInputProps) {
  const inputId = useId();
  const errorId = useId();

  return (
    <div className={styles.fieldGroup}>
      <label className={styles.fieldLabel} htmlFor={inputId}>
        {label}
      </label>
      <div
        className={`${styles.inputWrapper} ${
          error ? styles.inputWrapperError : ""
        }`}
      >
        <span className={styles.inputPrefix} aria-hidden="true">
          <LockOutlineIcon className={styles.inputIcon} />
        </span>
        <input
          id={inputId}
          name={name}
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={styles.input}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          className={styles.passwordToggle}
          aria-label={showPassword ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={showPassword}
        >
          {showPassword ? (
            <EyeIcon className={styles.toggleIcon} />
          ) : (
            <EyeOffIcon className={styles.toggleIcon} />
          )}
        </button>
      </div>
      {error && (
        <p id={errorId} className={styles.fieldError} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
