"use client";

import {
  ClipboardEvent,
  FormEvent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { ResendOtpResponseDto } from "@/application/dto/RecoveryDto";
import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";
import { createRecoveryUseCases } from "@/composition/recoveryComposition";
import { isValidEmailAddress, maskEmailAddress } from "@/domain/value-objects/EmailMask";
import { OTP_LENGTH, OtpCode } from "@/domain/value-objects/OtpCode";

export const INITIAL_OTP_COOLDOWN_SECONDS = 45;
export const DEV_OTP_AUTOFILL_DELAY_MS = 2000;

export interface RecoveryFeedback {
  tone: "info" | "success" | "error";
  message: string;
}

export interface UseVerifyEmailFormOptions {
  initialEmail?: string;
  gateway?: IRecoveryGateway;
}

/**
 * Formats seconds as MM:SS for the OTP resend countdown display.
 */
export function formatCountdown(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Client hook managing forgot-password email entry, 6-digit OTP entry,
 * development OTP auto-fill, countdown resend, and backend OTP verification.
 */
export function useVerifyEmailForm(options?: UseVerifyEmailFormOptions) {
  const router = useRouter();
  const { requestOtp, verifyOtp, resendOtp } = useMemo(
    () => createRecoveryUseCases(options?.gateway),
    [options?.gateway]
  );

  const initialTrimmedEmail = options?.initialEmail?.trim() ?? "";
  const hasValidInitialEmail = isValidEmailAddress(initialTrimmedEmail);

  const [email, setEmail] = useState(hasValidInitialEmail ? initialTrimmedEmail : "");
  const [draftEmail, setDraftEmail] = useState(initialTrimmedEmail);
  const [isEditingEmail, setIsEditingEmail] = useState(!hasValidInitialEmail);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [isRequestingOtp, setIsRequestingOtp] = useState(false);

  const [digits, setDigits] = useState<string[]>(() => Array(OTP_LENGTH).fill(""));
  const [pendingDevOtp, setPendingDevOtp] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(
    hasValidInitialEmail ? INITIAL_OTP_COOLDOWN_SECONDS : 0
  );
  const [isResending, setIsResending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<RecoveryFeedback | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const hasRequestedInitialRef = useRef(false);

  const applyOtpRequestResponse = useCallback(
    (targetEmail: string, response: ResendOtpResponseDto) => {
      if (response.sent) {
        setEmail(targetEmail);
        setDraftEmail(targetEmail);
        setEmailError(null);
        setIsEditingEmail(false);
        setDigits(Array(OTP_LENGTH).fill(""));
        setOtpError(null);
        setSecondsLeft(response.cooldownSeconds ?? INITIAL_OTP_COOLDOWN_SECONDS);

        if (response.devOtp && /^\d{6}$/.test(response.devOtp)) {
          setPendingDevOtp(response.devOtp);
        } else {
          setPendingDevOtp(null);
        }

        setFeedback({
          tone: "info",
          message: response.message,
        });
        return true;
      }

      if (response.status === "rate_limited" && typeof response.cooldownSeconds === "number") {
        setSecondsLeft(response.cooldownSeconds);
      }

      setFeedback({
        tone: "error",
        message: response.message,
      });
      return false;
    },
    []
  );

  // Trigger initial OTP request when arriving from /login with a valid ?email= param.
  useEffect(() => {
    if (!hasValidInitialEmail || hasRequestedInitialRef.current) {
      return;
    }

    hasRequestedInitialRef.current = true;
    setIsRequestingOtp(true);

    requestOtp
      .execute({ email: initialTrimmedEmail })
      .then((response) => {
        applyOtpRequestResponse(initialTrimmedEmail, response);
      })
      .catch(() => {
        setFeedback({
          tone: "error",
          message: "Unable to generate verification code. Please try again.",
        });
      })
      .finally(() => {
        setIsRequestingOtp(false);
      });
  }, [applyOtpRequestResponse, hasValidInitialEmail, initialTrimmedEmail, requestOtp]);

  // Countdown timer for OTP resend cooldown.
  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [secondsLeft]);

  // Development-only auto-fill after ~2 seconds (never auto-submits or navigates).
  useEffect(() => {
    if (!pendingDevOtp || !/^\d{6}$/.test(pendingDevOtp)) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setDigits(pendingDevOtp.split(""));
      setOtpError(null);
      setPendingDevOtp(null);
    }, DEV_OTP_AUTOFILL_DELAY_MS);

    return () => window.clearTimeout(timerId);
  }, [pendingDevOtp]);

  const maskedEmail = useMemo(() => maskEmailAddress(email), [email]);
  const formattedCountdown = useMemo(() => formatCountdown(secondsLeft), [secondsLeft]);
  const isOtpComplete = useMemo(
    () => digits.every((digit) => digit.length === 1),
    [digits]
  );

  const focusBox = useCallback((index: number) => {
    const target = inputRefs.current[index];
    if (target) {
      target.focus();
      target.select();
    }
  }, []);

  const handleDigitChange = useCallback(
    (index: number, rawValue: string) => {
      const cleaned = rawValue.replace(/\D/g, "");
      setPendingDevOtp(null);
      setOtpError(null);
      setFeedback(null);

      if (!cleaned) {
        setDigits((prev) => {
          const next = [...prev];
          next[index] = "";
          return next;
        });
        return;
      }

      if (cleaned.length > 1) {
        const distributed = cleaned.slice(0, OTP_LENGTH - index).split("");
        setDigits((prev) => {
          const next = [...prev];
          distributed.forEach((char, offset) => {
            next[index + offset] = char;
          });
          return next;
        });
        const nextFocus = Math.min(index + distributed.length, OTP_LENGTH - 1);
        focusBox(nextFocus);
        return;
      }

      setDigits((prev) => {
        const next = [...prev];
        next[index] = cleaned;
        return next;
      });

      if (index < OTP_LENGTH - 1) {
        focusBox(index + 1);
      }
    },
    [focusBox]
  );

  const handleDigitKeyDown = useCallback(
    (index: number, event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Backspace") {
        event.preventDefault();
        setPendingDevOtp(null);
        setOtpError(null);
        setFeedback(null);

        if (digits[index]) {
          setDigits((prev) => {
            const next = [...prev];
            next[index] = "";
            return next;
          });
          return;
        }

        if (index > 0) {
          setDigits((prev) => {
            const next = [...prev];
            next[index - 1] = "";
            return next;
          });
          focusBox(index - 1);
        }
        return;
      }

      if (event.key === "ArrowLeft" && index > 0) {
        event.preventDefault();
        focusBox(index - 1);
        return;
      }

      if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
        event.preventDefault();
        focusBox(index + 1);
      }
    },
    [digits, focusBox]
  );

  const handleOtpPaste = useCallback(
    (index: number, event: ClipboardEvent<HTMLInputElement>) => {
      event.preventDefault();
      const pasted = event.clipboardData.getData("text");
      const sanitized = OtpCode.sanitizeDigits(pasted);
      if (!sanitized) {
        return;
      }

      setPendingDevOtp(null);
      setOtpError(null);
      setFeedback(null);

      const startIndex = sanitized.length === OTP_LENGTH ? 0 : index;
      const chars = sanitized.slice(0, OTP_LENGTH - startIndex).split("");

      setDigits((prev) => {
        const next = [...prev];
        chars.forEach((char, offset) => {
          next[startIndex + offset] = char;
        });
        return next;
      });

      const targetIndex = Math.min(startIndex + chars.length - 1, OTP_LENGTH - 1);
      focusBox(targetIndex);
    },
    [focusBox]
  );

  const startEditingEmail = useCallback(() => {
    setDraftEmail(email);
    setEmailError(null);
    setIsEditingEmail(true);
  }, [email]);

  const cancelEditingEmail = useCallback(() => {
    if (!email) {
      return;
    }
    setDraftEmail(email);
    setEmailError(null);
    setIsEditingEmail(false);
  }, [email]);

  const saveEditedEmail = useCallback(async () => {
    if (isRequestingOtp) {
      return;
    }

    const trimmed = draftEmail.trim();
    if (!isValidEmailAddress(trimmed)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    setEmailError(null);
    setFeedback(null);
    setIsRequestingOtp(true);

    try {
      const response = await requestOtp.execute({ email: trimmed });
      applyOtpRequestResponse(trimmed, response);
    } catch {
      setFeedback({
        tone: "error",
        message: "Unable to request verification code. Please try again.",
      });
    } finally {
      setIsRequestingOtp(false);
    }
  }, [applyOtpRequestResponse, draftEmail, isRequestingOtp, requestOtp]);

  const handleResend = useCallback(async () => {
    if (secondsLeft > 0 || isResending || isRequestingOtp) {
      return;
    }

    if (!isValidEmailAddress(email)) {
      setEmailError("Please enter a valid registered email address.");
      setIsEditingEmail(true);
      return;
    }

    setIsResending(true);
    setOtpError(null);
    setFeedback(null);

    try {
      const response = await resendOtp.execute({ email }, secondsLeft);
      if (response.sent) {
        setSecondsLeft(response.cooldownSeconds ?? INITIAL_OTP_COOLDOWN_SECONDS);
        setDigits(Array(OTP_LENGTH).fill(""));
        if (response.devOtp && /^\d{6}$/.test(response.devOtp)) {
          setPendingDevOtp(response.devOtp);
        }
        setFeedback({
          tone: "success",
          message: response.message,
        });
      } else {
        if (response.status === "rate_limited" && typeof response.cooldownSeconds === "number") {
          setSecondsLeft(response.cooldownSeconds);
        }
        setFeedback({
          tone: "error",
          message: response.message,
        });
      }
    } catch {
      setFeedback({
        tone: "error",
        message: "Unable to resend verification code. Please try again.",
      });
    } finally {
      setIsResending(false);
    }
  }, [email, isRequestingOtp, isResending, resendOtp, secondsLeft]);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isSubmitting || isRequestingOtp) {
        return;
      }

      setFeedback(null);

      const activeEmail = (isEditingEmail ? draftEmail : email).trim();
      const emailIsValid = isValidEmailAddress(activeEmail);
      const code = digits.join("");
      const validation = OtpCode.validate(code);

      if (!emailIsValid) {
        setEmailError("Please enter a valid registered email address.");
        setIsEditingEmail(true);
      } else {
        setEmailError(null);
      }

      if (!validation.isValid) {
        setOtpError(validation.error ?? "Please enter the 6-digit verification code.");
        if (emailIsValid) {
          const firstEmptyIndex = digits.findIndex((digit) => digit.length === 0);
          if (firstEmptyIndex >= 0) {
            focusBox(firstEmptyIndex);
          }
        }
      } else {
        setOtpError(null);
      }

      if (!emailIsValid || !validation.isValid) {
        return;
      }

      setIsSubmitting(true);

      try {
        const result = await verifyOtp.execute({
          email: activeEmail,
          code: validation.sanitizedCode,
        });

        if (result.verified) {
          router.push("/reset-password");
          return;
        }

        if (
          result.status === "invalid_otp" ||
          result.status === "expired_otp" ||
          result.status === "rate_limited"
        ) {
          setOtpError(result.message);
        } else {
          setFeedback({
            tone: "error",
            message: result.message,
          });
        }
      } catch {
        setFeedback({
          tone: "error",
          message: "Unable to verify code right now. Please try again.",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      digits,
      draftEmail,
      email,
      focusBox,
      isEditingEmail,
      isRequestingOtp,
      isSubmitting,
      router,
      verifyOtp,
    ]
  );

  return {
    email,
    maskedEmail,
    draftEmail,
    setDraftEmail,
    isEditingEmail,
    isRequestingOtp,
    emailError,
    digits,
    otpError,
    isOtpComplete,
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
  };
}
