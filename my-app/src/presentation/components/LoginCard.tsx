"use client";

import { useId } from "react";
import { useLoginForm } from "@/hooks/useLoginForm";
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  LockOutlineIcon,
  MedicalHeartPulseIcon,
  ShieldCheckSolidIcon,
  UserOutlineIcon,
} from "@/presentation/components/icons/MediEdgeIcons";
import styles from "@/presentation/styles/login.module.css";


/**
 * Interactive login card handling credential input, visibility toggle, and frontend validation.
 */
export function LoginCard() {
  const identifierId = useId();
  const passwordId = useId();
  const rememberId = useId();
  const identifierErrorId = useId();
  const passwordErrorId = useId();

  const {
    identifier,
    password,
    rememberMe,
    showPassword,
    fieldErrors,
    statusFeedback,
    isSubmitting,
    handleIdentifierChange,
    handlePasswordChange,
    handleRememberMeChange,
    togglePasswordVisibility,
    handleForgotPassword,
    handleSubmit,
  } = useLoginForm();

  return (
    <section className={styles.loginCard} aria-labelledby="login-card-heading">
      <div className={styles.cardHeader}>
        <MedicalHeartPulseIcon className={styles.cardHeartIcon} />
        <h2 id="login-card-heading" className={styles.cardTitle}>
          Welcome Back
        </h2>
        <p className={styles.cardSubtitle}>Sign in to access your hospital workspace.</p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate autoComplete="off">
        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel} htmlFor={identifierId}>
            <UserOutlineIcon className={styles.labelIcon} />
            <span>Employee ID or Email</span>
          </label>
          <div
            className={`${styles.inputWrapper} ${fieldErrors.identifier ? styles.inputWrapperError : ""
              }`}
          >
            <span className={styles.inputPrefix} aria-hidden="true">
              <UserOutlineIcon className={styles.inputIcon} />
            </span>
            <input
              id={identifierId}
              name="identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={handleIdentifierChange}
              placeholder="Enter your employee ID or email"
              className={styles.input}
              aria-invalid={Boolean(fieldErrors.identifier)}
              aria-describedby={fieldErrors.identifier ? identifierErrorId : undefined}
            />
          </div>
          {fieldErrors.identifier && (
            <p id={identifierErrorId} className={styles.fieldError} role="alert">
              {fieldErrors.identifier}
            </p>
          )}
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel} htmlFor={passwordId}>
            <LockOutlineIcon className={styles.labelIcon} />
            <span>Password</span>
          </label>
          <div
            className={`${styles.inputWrapper} ${fieldErrors.password ? styles.inputWrapperError : ""
              }`}
          >
            <span className={styles.inputPrefix} aria-hidden="true">
              <LockOutlineIcon className={styles.inputIcon} />
            </span>
            <input
              id={passwordId}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={handlePasswordChange}
              placeholder="Enter your password"
              className={styles.input}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? passwordErrorId : undefined}
            />
            <button
              type="button"
              onClick={togglePasswordVisibility}
              className={styles.passwordToggle}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? (
                <EyeIcon className={styles.toggleIcon} />
              ) : (
                <EyeOffIcon className={styles.toggleIcon} />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p id={passwordErrorId} className={styles.fieldError} role="alert">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div className={styles.optionsRow}>
          <label className={styles.rememberLabel} htmlFor={rememberId}>
            <input
              id={rememberId}
              name="rememberMe"
              type="checkbox"
              checked={rememberMe}
              onChange={handleRememberMeChange}
              className={styles.checkbox}
            />
            <span>Remember Me</span>
          </label>

          <button
            type="button"
            onClick={handleForgotPassword}
            className={styles.forgotButton}
          >
            Forgot Password?
          </button>
        </div>

        {statusFeedback && (
          <div
            className={`${styles.statusBanner} ${statusFeedback.tone === "error"
              ? styles.statusBannerError
              : statusFeedback.tone === "success"
                ? styles.statusBannerSuccess
                : styles.statusBannerInfo
              }`}
            role="status"
            aria-live="polite"
          >
            {statusFeedback.message}
          </div>
        )}

        <button
          type="submit"
          className={styles.submitButton}
          disabled={isSubmitting}
        >
          <span>{isSubmitting ? "Signing In..." : "Sign In"}</span>
          <ArrowRightIcon className={styles.submitArrow} />
        </button>
      </form>

      <div className={styles.securityFooter}>
        <ShieldCheckSolidIcon className={styles.securityShield} />
        <span>Your data is secure and local</span>
      </div>
    </section>
  );
}
