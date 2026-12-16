export interface SendOtpEmailInput {
  toEmail: string;
  recipientName: string;
  otpCode: string;
  expiresInMinutes: number;
}

export interface EmailSendResult {
  delivered: boolean;
  provider: string;
  reason?: string;
}

/**
 * Abstraction for transactional email delivery (e.g. SMTP, Resend, SES).
 * Allows replacing the unconfigured stub without altering recovery use cases.
 */
export interface IEmailSender {
  sendPasswordResetOtp(input: SendOtpEmailInput): Promise<EmailSendResult>;
}
