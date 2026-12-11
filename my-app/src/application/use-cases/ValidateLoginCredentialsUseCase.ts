import {
  LoginRequestDto,
  LoginValidationResultDto,
} from "@/application/dto/LoginRequestDto";
import { LoginCredentials } from "@/domain/value-objects/LoginCredentials";

/**
 * Application use case responsible for validating login inputs before authentication dispatch.
 */
export class ValidateLoginCredentialsUseCase {
  public execute(request: LoginRequestDto): LoginValidationResultDto {
    const validation = LoginCredentials.validate({
      identifier: request.identifier,
      password: request.password,
    });

    if (!validation.isValid) {
      return {
        isValid: false,
        fieldErrors: validation.fieldErrors,
      };
    }

    return {
      isValid: true,
      sanitizedRequest: {
        identifier: validation.sanitizedIdentifier,
        password: request.password,
        rememberMe: request.rememberMe,
      },
      fieldErrors: {},
    };
  }
}
