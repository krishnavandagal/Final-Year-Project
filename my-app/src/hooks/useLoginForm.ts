"use client";

import { ChangeEvent, FormEvent, useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LoginRequestDto } from "@/application/dto/LoginRequestDto";
import { createAuthUseCases } from "@/composition/authComposition";
import { LoginFieldErrors, LoginFieldName } from "@/domain/exceptions/ValidationError";
import { getDashboardPathForUser } from "@/domain/value-objects/DashboardRole";
import { isValidEmailAddress } from "@/domain/value-objects/EmailMask";

export interface LoginStatusFeedback {
  tone: "info" | "success" | "error";
  message: string;
}

export interface UseLoginFormOptions {
  onValidSubmit?: (payload: LoginRequestDto) => Promise<void> | void;
}

/**
 * Presentation state hook for the MediEdge AI login form.
 * Delegates validation rules to the Application use case.
 */
export function useLoginForm(options?: UseLoginFormOptions) {
  const router = useRouter();
  const { validateLoginCredentials, authGateway } = useMemo(
    () => createAuthUseCases(),
    []
  );

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [statusFeedback, setStatusFeedback] = useState<LoginStatusFeedback | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFieldError = useCallback((field: LoginFieldName) => {
    setFieldErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const handleIdentifierChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setIdentifier(event.target.value);
      clearFieldError("identifier");
      setStatusFeedback(null);
    },
    [clearFieldError]
  );

  const handlePasswordChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setPassword(event.target.value);
      clearFieldError("password");
      setStatusFeedback(null);
    },
    [clearFieldError]
  );

  const handleRememberMeChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setRememberMe(event.target.checked);
  }, []);

  const togglePasswordVisibility = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleForgotPassword = useCallback(() => {
    const trimmed = identifier.trim();
    if (isValidEmailAddress(trimmed)) {
      router.push(`/verify-email?email=${encodeURIComponent(trimmed)}`);
      return;
    }
    router.push("/verify-email");
  }, [identifier, router]);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setStatusFeedback(null);

      const validation = validateLoginCredentials.execute({
        identifier,
        password,
        rememberMe,
      });

      if (!validation.isValid || !validation.sanitizedRequest) {
        setFieldErrors(validation.fieldErrors);
        return;
      }

      setFieldErrors({});
      setIsSubmitting(true);

      try {
        if (options?.onValidSubmit) {
          await options.onValidSubmit(validation.sanitizedRequest);
          return;
        }

        const result = await authGateway.signIn(validation.sanitizedRequest);

        if (!result.authenticated) {
          if (result.fieldErrors) {
            setFieldErrors(result.fieldErrors);
          }
          setStatusFeedback({
            tone: "error",
            message: result.message || "Unable to sign in. Please check your credentials.",
          });
          return;
        }

        const targetDashboard = result.user
          ? getDashboardPathForUser(result.user)
          : "/dashboard";

        const profileSummary = result.user
          ? `${result.user.fullName} (${result.user.roleName})`
          : "staff member";

        setStatusFeedback({
          tone: "success",
          message: `Welcome, ${profileSummary}. Redirecting to your workspace...`,
        });

        router.push(targetDashboard);
        router.refresh();
      } catch {
        setStatusFeedback({
          tone: "error",
          message: "Unable to process sign-in request. Please try again.",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [authGateway, identifier, options, password, rememberMe, router, validateLoginCredentials]
  );

  return {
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
  };
}
