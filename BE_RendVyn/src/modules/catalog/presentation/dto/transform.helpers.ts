/**
 * Hàm chuẩn hóa đầu vào dùng trong `@Transform` của DTO catalog.
 */
export function trimString({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

/** Query rỗng (`?q=`) coi như không truyền. */
export function emptyToUndefined({ value }: { value: unknown }): unknown {
  if (typeof value !== 'string') {
    return value;
  }
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

/** Query số: chuỗi rỗng bỏ qua, còn lại đổi sang Number để `@IsInt` kiểm tra. */
export function toOptionalNumber({ value }: { value: unknown }): unknown {
  if (typeof value !== 'string') {
    return value;
  }
  const trimmed = value.trim();
  return trimmed === '' ? undefined : Number(trimmed);
}

/** UUID không phân biệt hoa thường: đưa về chữ thường để so sánh với id trong DB. */
export function lowerCaseString({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.trim().toLowerCase() : value;
}
