import {
  EmailSendResult,
  IEmailSender,
  SendOtpEmailInput,
} from "@/application/interfaces/IEmailSender";

/**
 * Placeholder email provider used until an SMTP/API email service is configured.
 * Never logs OTPs and never falsely reports email delivery.
 */
export class UnconfiguredEmailSender implements IEmailSender {
  public async sendPasswordResetOtp(
    input: SendOtpEmailInput
  ): Promise<EmailSendResult> {
    void input;
    return {
      delivered: false,
      provider: "unconfigured",
      reason: "Email delivery provider is not configured.",
    };
  }
}
