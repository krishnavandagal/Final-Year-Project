-- Migration: 001_forgot_password_recovery.sql
-- Safe, idempotent schema enhancements for MediEdge AI Forgot Password, OTP, and Reset Token flows.
-- Preserves all existing tables and data.

ALTER TABLE public.email_verification_codes
  ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS resend_available_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS invalidated_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_email_verification_codes_pending_lookup
  ON public.email_verification_codes (user_id, created_at DESC)
  WHERE verified_at IS NULL AND invalidated_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_email_verification_codes_rate_limit
  ON public.email_verification_codes (user_id, created_at DESC);

ALTER TABLE public.password_reset_tokens
  ADD COLUMN IF NOT EXISTS invalidated_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_valid_lookup
  ON public.password_reset_tokens (token_hash, expires_at)
  WHERE used_at IS NULL AND invalidated_at IS NULL;
