"use client";

import { ChangeEvent, FormEvent, useCallback, useMemo, useState } from "react";
import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";
import { createRecoveryUseCases } from "@/composition/recoveryComposition";
import {
  evaluatePasswordRequirements,
  validatePasswordResetPolicy,
} from "@/domain/value-objects/PasswordPolicy";
import { RecoveryFeedback } from "@/hooks/useVerifyEmailForm";

export interface UseResetPasswordFormOptions {
  recoveryToken?: string;
  hasVerifiedSession?: boolean;
  gateway?: IRecoveryGateway;
}

/**
 * Client hook managing dynamic password policy checks, visibility toggles, and reset submission.
 */
export function useResetPasswordForm(options?: UseResetPasswordFormOptions) {
  const { resetPassword } = useMemo(
    () => createRecoveryUseCases(options?.gateway),
    [options?.gateway]
  );

  const recoveryToken = options?.recoveryToken?.trim() ?? "";
  const hasVerifiedSession = Boolean(options?.hasVerifiedSession || recoveryToken);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newPasswordError, setNewPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<RecoveryFeedback | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const requirements = useMemo(
    () => evaluatePasswordRequirements(newPassword),
    [newPassword]
  );

  const isMismatch = useMemo(
    () => confirmPassword.length > 0 && newPassword !== confirmPassword,
    [confirmPassword, newPassword]
  );

  const handleNewPasswordChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setNewPassword(value);
      setNewPasswordError(null);
      setFeedback(null);
      if (confirmPassword && value === confirmPassword) {
        setConfirmPasswordError(null);
      }
    },
    [confirmPassword]
  );

  const handleConfirmPasswordChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setConfirmPassword(value);
      setConfirmPasswordError(null);
      setFeedback(null);
    },
    []
  );

  const toggleNewPasswordVisibility = useCallback(() => {
    setShowNewPassword((prev) => !prev);
  }, []);

  const toggleConfirmPasswordVisibility = useCallback(() => {
    setShowConfirmPassword((prev) => !prev);
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isSubmitting) {
        return;
      }

      setFeedback(null);

      const policy = validatePasswordResetPolicy(newPassword, confirmPassword);
      if (!policy.isValid) {
        setNewPasswordError(policy.newPasswordError ?? null);
        setConfirmPasswordError(policy.confirmPasswordError ?? null);
        return;
      }

      setNewPasswordError(null);
      setConfirmPasswordError(null);
      setIsSubmitting(true);

      try {
        const result = await resetPassword.execute({
          recoveryToken,
          hasVerifiedSession,
          newPassword,
          confirmPassword,
        });

        if (result.updated) {
          setIsSuccessModalOpen(true);
          return;
        }

        if (result.newPasswordError) {
          setNewPasswordError(result.newPasswordError);
        }
        if (result.confirmPasswordError) {
          setConfirmPasswordError(result.confirmPasswordError);
        }

        setFeedback({
          tone: result.status === "backend_pending" ? "info" : "error",
          message: result.message,
        });
      } catch {
        setFeedback({
          tone: "error",
          message: "Unable to update password right now. Please try again.",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [confirmPassword, hasVerifiedSession, isSubmitting, newPassword, recoveryToken, resetPassword]
  );

  const closeSuccessModal = useCallback(() => {
    setIsSuccessModalOpen(false);
  }, []);

  return {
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
  };
}
