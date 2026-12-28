import { DomainError } from '../../../shared/domain/domain.error';
import { USERS_ERROR_CODES, USERS_MESSAGES } from './users.constants';

export class UserNotFoundError extends DomainError {
  constructor() {
    super(USERS_MESSAGES.USER_NOT_FOUND, 404, USERS_ERROR_CODES.USER_NOT_FOUND);
  }
}

export class AddressNotFoundError extends DomainError {
  constructor() {
    super(
      USERS_MESSAGES.ADDRESS_NOT_FOUND,
      404,
      USERS_ERROR_CODES.ADDRESS_NOT_FOUND,
    );
  }
}

export class AddressForbiddenError extends DomainError {
  constructor() {
    super(
      USERS_MESSAGES.ADDRESS_FORBIDDEN,
      403,
      USERS_ERROR_CODES.ADDRESS_FORBIDDEN,
    );
  }
}

export class ProductNotAvailableError extends DomainError {
  constructor() {
    super(
      USERS_MESSAGES.PRODUCT_NOT_AVAILABLE,
      404,
      USERS_ERROR_CODES.PRODUCT_NOT_AVAILABLE,
    );
  }
}

export class WishlistItemAlreadyExistsError extends DomainError {
  constructor() {
    super(
      USERS_MESSAGES.WISHLIST_ITEM_ALREADY_EXISTS,
      409,
      USERS_ERROR_CODES.WISHLIST_ITEM_ALREADY_EXISTS,
    );
  }
}

export class WishlistItemNotFoundError extends DomainError {
  constructor() {
    super(
      USERS_MESSAGES.WISHLIST_ITEM_NOT_FOUND,
      404,
      USERS_ERROR_CODES.WISHLIST_ITEM_NOT_FOUND,
    );
  }
}

export class CannotChangeOwnStatusError extends DomainError {
  constructor() {
    super(
      USERS_MESSAGES.CANNOT_CHANGE_OWN_STATUS,
      400,
      USERS_ERROR_CODES.CANNOT_CHANGE_OWN_STATUS,
    );
  }
}

export class UserStatusUnchangedError extends DomainError {
  constructor() {
    super(
      USERS_MESSAGES.USER_STATUS_UNCHANGED,
      409,
      USERS_ERROR_CODES.USER_STATUS_UNCHANGED,
    );
  }
}
