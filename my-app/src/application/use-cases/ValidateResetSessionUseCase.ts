import { IOtpCryptoService } from "@/application/interfaces/IOtpCryptoService";
import { IRecoveryRepository } from "@/domain/repositories/IRecoveryRepository";
import { IUserRepository } from "@/domain/repositories/IUserRepository";

/**
 * Verifies whether an HttpOnly reset-authorization cookie corresponds to an active,
 * unredeemed token in PostgreSQL.
 */
export class ValidateResetSessionUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly recoveryRepository: IRecoveryRepository,
    private readonly otpCrypto: IOtpCryptoService
  ) {}

  public async execute(resetToken: string | undefined): Promise<boolean> {
    const rawToken = resetToken?.trim();
    if (!rawToken) {
      return false;
    }

    const tokenHash = this.otpCrypto.hashResetToken(rawToken);
    const activeToken = await this.recoveryRepository.findActiveResetTokenByHash(tokenHash);
    if (!activeToken) {
      return false;
    }

    const user = await this.userRepository.findById(activeToken.userId);
    return Boolean(user && user.isActive);
  }
}
