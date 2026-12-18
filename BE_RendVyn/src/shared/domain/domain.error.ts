export interface FieldValidationError {
  field: string;
  message: string;
}

/**
 * Lỗi nghiệp vụ thuần ở tầng Domain, không phụ thuộc NestJS hay Prisma.
 */
export class DomainError extends Error {
  constructor(
    public readonly message: string,
    public readonly statusCode: number = 400,
    public readonly errorCode?: string,
    public readonly errors?: FieldValidationError[],
  ) {
    super(message);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
