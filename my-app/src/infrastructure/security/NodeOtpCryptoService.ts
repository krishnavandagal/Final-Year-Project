import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";
import { IOtpCryptoService } from "@/application/interfaces/IOtpCryptoService";

const DEV_OTP_PEPPER = "mediedge-local-dev-otp-pepper";

function getOtpHmacKey(): string {
  const configured =
    process.env.AUTH_SESSION_SECRET ?? process.env.SESSION_SECRET;
  if (!configured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SESSION_SECRET environment variable must be set in production.");
    }
    return DEV_OTP_PEPPER;
  }
  return configured;
}

/**
 * Node.js CSPRNG & HMAC/SHA-256 implementation for OTP codes and reset authorization tokens.
 */
export class NodeOtpCryptoService implements IOtpCryptoService {
  public generateSixDigitOtp(): string {
    return String(randomInt(0, 1_000_000)).padStart(6, "0");
  }

  public hashOtp(email: string, otpCode: string): string {
    return createHmac("sha256", getOtpHmacKey())
      .update(`${email.trim().toLowerCase()}:${otpCode.trim()}`)
      .digest("hex");
  }

  public verifyOtpHash(email: string, otpCode: string, storedHash: string): boolean {
    const computed = this.hashOtp(email, otpCode);
    const computedBuf = Buffer.from(computed, "hex");
    const storedBuf = Buffer.from(storedHash, "hex");

    if (computedBuf.length !== storedBuf.length || computedBuf.length === 0) {
      return false;
    }

    return timingSafeEqual(computedBuf, storedBuf);
  }

  public generateResetToken(): string {
    return randomBytes(32).toString("hex");
  }

  public hashResetToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
