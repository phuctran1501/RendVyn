import { TransactionContext } from '../../../shared/application/unit-of-work.interface';

/**
 * Token DI cho repository địa chỉ nhận hàng.
 */
export const ADDRESS_REPOSITORY = Symbol('ADDRESS_REPOSITORY');

export interface AddressView {
  id: string;
  recipientName: string;
  phone: string;
  provinceCode: string;
  districtName: string | null;
  wardName: string;
  streetAddress: string;
  isDefault: boolean;
}

export interface AddressRecord extends AddressView {
  userId: string;
}

export interface CreateAddressInput {
  userId: string;
  recipientName: string;
  phone: string;
  provinceCode: string;
  districtName: string | null;
  wardName: string;
  streetAddress: string;
  isDefault: boolean;
}

export interface UpdateAddressInput {
  recipientName?: string;
  phone?: string;
  provinceCode?: string;
  districtName?: string | null;
  wardName?: string;
  streetAddress?: string;
  isDefault?: boolean;
}

/**
 * Port truy cập dữ liệu địa chỉ nhận hàng 2 cấp (thuần TS, không phụ thuộc Prisma).
 */
export interface IAddressRepository {
  listByUserId(userId: string): Promise<AddressRecord[]>;
  findById(id: string, tx?: TransactionContext): Promise<AddressRecord | null>;
  countByUserId(userId: string, tx?: TransactionContext): Promise<number>;
  clearDefaultForUser(userId: string, tx?: TransactionContext): Promise<void>;
  create(
    input: CreateAddressInput,
    tx?: TransactionContext,
  ): Promise<AddressRecord>;
  update(
    id: string,
    input: UpdateAddressInput,
    tx?: TransactionContext,
  ): Promise<AddressRecord>;
  delete(id: string, tx?: TransactionContext): Promise<void>;
  findLatestByUserId(
    userId: string,
    tx?: TransactionContext,
  ): Promise<AddressRecord | null>;
  setDefaultById(id: string, tx?: TransactionContext): Promise<void>;
}
