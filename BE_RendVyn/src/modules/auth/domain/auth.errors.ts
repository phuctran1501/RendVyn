import { DomainError } from '../../../shared/domain/domain.error';
import { AUTH_ERROR_CODES, AUTH_MESSAGES } from './auth.constants';

export class EmailAlreadyExistsError extends DomainError {
  constructor() {
    super(
      AUTH_MESSAGES.EMAIL_ALREADY_EXISTS,
      409,
      AUTH_ERROR_CODES.EMAIL_ALREADY_EXISTS,
    );
  }
}

export class OtpInvalidError extends DomainError {
  constructor() {
    super(AUTH_MESSAGES.OTP_INVALID, 400, AUTH_ERROR_CODES.OTP_INVALID);
  }
}

export class OtpExpiredError extends DomainError {
  constructor() {
    super(AUTH_MESSAGES.OTP_EXPIRED, 400, AUTH_ERROR_CODES.OTP_EXPIRED);
  }
}

export class OtpMaxAttemptsError extends DomainError {
  constructor() {
    super(
      AUTH_MESSAGES.OTP_MAX_ATTEMPTS,
      429,
      AUTH_ERROR_CODES.OTP_MAX_ATTEMPTS,
    );
  }
}

export class OtpCooldownActiveError extends DomainError {
  constructor(remainingSeconds: number) {
    super(
      AUTH_MESSAGES.OTP_COOLDOWN_ACTIVE(remainingSeconds),
      429,
      AUTH_ERROR_CODES.OTP_COOLDOWN_ACTIVE,
    );
  }
}

export class EmailAlreadyVerifiedError extends DomainError {
  constructor() {
    super(
      AUTH_MESSAGES.EMAIL_ALREADY_VERIFIED,
      409,
      AUTH_ERROR_CODES.EMAIL_ALREADY_VERIFIED,
    );
  }
}

export class InvalidCredentialsError extends DomainError {
  constructor() {
    super(
      AUTH_MESSAGES.INVALID_CREDENTIALS,
      401,
      AUTH_ERROR_CODES.INVALID_CREDENTIALS,
    );
  }
}

export class EmailNotVerifiedError extends DomainError {
  constructor() {
    super(
      AUTH_MESSAGES.EMAIL_NOT_VERIFIED,
      403,
      AUTH_ERROR_CODES.EMAIL_NOT_VERIFIED,
    );
  }
}

export class AccountLockedError extends DomainError {
  constructor() {
    super(AUTH_MESSAGES.ACCOUNT_LOCKED, 403, AUTH_ERROR_CODES.ACCOUNT_LOCKED);
  }
}

export class RefreshTokenInvalidError extends DomainError {
  constructor() {
    super(
      AUTH_MESSAGES.REFRESH_TOKEN_INVALID,
      401,
      AUTH_ERROR_CODES.REFRESH_TOKEN_INVALID,
    );
  }
}

export class RefreshTokenExpiredError extends DomainError {
  constructor() {
    super(
      AUTH_MESSAGES.REFRESH_TOKEN_EXPIRED,
      401,
      AUTH_ERROR_CODES.REFRESH_TOKEN_EXPIRED,
    );
  }
}

export class MailDeliveryFailedError extends DomainError {
  constructor() {
    super(
      AUTH_MESSAGES.MAIL_DELIVERY_FAILED,
      503,
      AUTH_ERROR_CODES.MAIL_DELIVERY_FAILED,
    );
  }
}

export class UserNotFoundError extends DomainError {
  constructor() {
    super(AUTH_MESSAGES.USER_NOT_FOUND, 404, AUTH_ERROR_CODES.USER_NOT_FOUND);
  }
}
