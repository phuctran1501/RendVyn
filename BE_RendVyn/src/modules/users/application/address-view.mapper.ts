import {
  AddressRecord,
  AddressView,
} from '../domain/address.repository.interface';

/**
 * Loại bỏ `userId` nội bộ khi trả địa chỉ nhận hàng cho client.
 */
export function toAddressView(record: AddressRecord): AddressView {
  return {
    id: record.id,
    recipientName: record.recipientName,
    phone: record.phone,
    provinceCode: record.provinceCode,
    districtName: record.districtName,
    wardName: record.wardName,
    streetAddress: record.streetAddress,
    isDefault: record.isDefault,
  };
}
