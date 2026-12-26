import { DomainError } from '../../../shared/domain/domain.error';
import { CATALOG_ERROR_CODES, CATALOG_MESSAGES } from './catalog.constants';

export class CategoryNotFoundError extends DomainError {
  constructor() {
    super(
      CATALOG_MESSAGES.CATEGORY_NOT_FOUND,
      404,
      CATALOG_ERROR_CODES.CATEGORY_NOT_FOUND,
    );
  }
}

export class CategoryParentNotFoundError extends DomainError {
  constructor() {
    super(
      CATALOG_MESSAGES.CATEGORY_PARENT_NOT_FOUND,
      404,
      CATALOG_ERROR_CODES.CATEGORY_PARENT_NOT_FOUND,
    );
  }
}

export class CategoryParentInvalidError extends DomainError {
  constructor() {
    super(
      CATALOG_MESSAGES.CATEGORY_PARENT_INVALID,
      400,
      CATALOG_ERROR_CODES.CATEGORY_PARENT_INVALID,
    );
  }
}

export class CategorySlugExistsError extends DomainError {
  constructor() {
    super(
      CATALOG_MESSAGES.CATEGORY_SLUG_EXISTS,
      409,
      CATALOG_ERROR_CODES.CATEGORY_SLUG_EXISTS,
    );
  }
}

export class CategoryInUseError extends DomainError {
  constructor() {
    super(
      CATALOG_MESSAGES.CATEGORY_IN_USE,
      409,
      CATALOG_ERROR_CODES.CATEGORY_IN_USE,
    );
  }
}

export class BrandNotFoundError extends DomainError {
  constructor() {
    super(
      CATALOG_MESSAGES.BRAND_NOT_FOUND,
      404,
      CATALOG_ERROR_CODES.BRAND_NOT_FOUND,
    );
  }
}

export class BrandAlreadyExistsError extends DomainError {
  constructor() {
    super(
      CATALOG_MESSAGES.BRAND_ALREADY_EXISTS,
      409,
      CATALOG_ERROR_CODES.BRAND_ALREADY_EXISTS,
    );
  }
}

export class BrandInUseError extends DomainError {
  constructor() {
    super(CATALOG_MESSAGES.BRAND_IN_USE, 409, CATALOG_ERROR_CODES.BRAND_IN_USE);
  }
}

export class ProductNotFoundError extends DomainError {
  constructor() {
    super(
      CATALOG_MESSAGES.PRODUCT_NOT_FOUND,
      404,
      CATALOG_ERROR_CODES.PRODUCT_NOT_FOUND,
    );
  }
}

export class PriceRangeInvalidError extends DomainError {
  constructor() {
    super(
      CATALOG_MESSAGES.PRICE_RANGE_INVALID,
      400,
      CATALOG_ERROR_CODES.PRICE_RANGE_INVALID,
    );
  }
}

export class InvalidIdError extends DomainError {
  constructor() {
    super(CATALOG_MESSAGES.INVALID_ID, 400, CATALOG_ERROR_CODES.INVALID_ID);
  }
}

export class SlugInvalidError extends DomainError {
  constructor() {
    super(CATALOG_MESSAGES.SLUG_INVALID, 400, CATALOG_ERROR_CODES.SLUG_INVALID);
  }
}
