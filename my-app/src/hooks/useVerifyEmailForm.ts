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
import { IRecoveryGateway } from "@/application/interfaces/IRecoveryGateway";
import { createRecoveryUseCases } from "@/composition/recoveryComposition";
import { isValidEmailAddress, maskEmailAddress } from "@/domain/value-objects/EmailMask";
import { OTP_LENGTH, OtpCode } from "@/domain/value-objects/OtpCode";

export const INITIAL_OTP_COOLDOWN_SECONDS = 45;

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
 * Client hook managing 6-digit OTP entry, paste, countdown resend, and email masking.
 */
export function useVerifyEmailForm(options?: UseVerifyEmailFormOptions) {
  const router = useRouter();
  const { verifyOtp, resendOtp } = useMemo(
    () => createRecoveryUseCases(options?.gateway),
    [options?.gateway]
  );

  const [email, setEmail] = useState(options?.initialEmail?.trim() ?? "");
  const [draftEmail, setDraftEmail] = useState(options?.initialEmail?.trim() ?? "");
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  const [digits, setDigits] = useState<string[]>(() => Array(OTP_LENGTH).fill(""));
  const [otpError, setOtpError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(INITIAL_OTP_COOLDOWN_SECONDS);
  const [isResending, setIsResending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<RecoveryFeedback | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [secondsLeft]);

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
    setDraftEmail(email);
    setEmailError(null);
    setIsEditingEmail(false);
  }, [email]);

  const saveEditedEmail = useCallback(() => {
    const trimmed = draftEmail.trim();
    if (!isValidEmailAddress(trimmed)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    setEmail(trimmed);
    setEmailError(null);
    setIsEditingEmail(false);
    setDigits(Array(OTP_LENGTH).fill(""));
    setOtpError(null);
    setFeedback(
      options?.gateway
        ? {
            tone: "info",
            message: "Email updated. Request a new code when ready.",
          }
        : {
            tone: "info",
            message:
              "Email updated for preview. Backend OTP email delivery is pending integration.",
          }
    );
  }, [draftEmail, options?.gateway]);

  const handleResend = useCallback(async () => {
    if (secondsLeft > 0 || isResending) {
      return;
    }

    setIsResending(true);
    setOtpError(null);
    setFeedback(null);

    try {
      const response = await resendOtp.execute({ email }, secondsLeft);
      if (response.sent) {
        setSecondsLeft(response.cooldownSeconds ?? INITIAL_OTP_COOLDOWN_SECONDS);
        setFeedback({
          tone: "success",
          message: response.message,
        });
      } else {
        setFeedback({
          tone: response.status === "backend_pending" ? "info" : "error",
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
  }, [email, isResending, resendOtp, secondsLeft]);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isSubmitting) {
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
        if (isEditingEmail) {
          setEmail(activeEmail);
          setIsEditingEmail(false);
        }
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
        if (result.verified && result.recoveryToken) {
          router.push(
            `/reset-password?token=${encodeURIComponent(result.recoveryToken)}`
          );
          return;
        }

        if (result.status === "backend_pending") {
          router.push("/reset-password");
          return;
        }

        if (result.status === "invalid_otp" || result.status === "expired_otp") {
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
    [digits, draftEmail, email, focusBox, isEditingEmail, isSubmitting, router, verifyOtp]
  );

  return {
    email,
    maskedEmail,
    draftEmail,
    setDraftEmail,
    isEditingEmail,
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
