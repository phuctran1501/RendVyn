/**
 * Token DI cho Unit of Work dùng chung ở tầng Application.
 */
export const UNIT_OF_WORK = Symbol('UNIT_OF_WORK');

/**
 * Ngữ cảnh giao dịch trừu tượng để tầng Application không phụ thuộc @prisma/client.
 */
export type TransactionContext = {
  readonly __transactionBrand?: unique symbol;
};

/**
 * Điều phối giao dịch nguyên tử cho các Command ghi nhiều bảng.
 */
export interface IUnitOfWork {
  runInTransaction<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T>;
}
