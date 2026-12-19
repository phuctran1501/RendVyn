import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);
dayjs.extend(timezone);

const VN_TIMEZONE = 'Asia/Ho_Chi_Minh';
const NBSP = '\u00a0'; // Giữ số và đơn vị trên cùng một dòng

const numberFormatter = new Intl.NumberFormat('vi-VN');

export function formatVnd(amount: number) {
  return `${numberFormatter.format(amount)}${NBSP}đ`;
}

/** Đổi chuỗi ISO 8601 UTC từ BE sang giờ Việt Nam. */
export function formatDateTimeVN(utcIso: string, pattern = 'DD/MM/YYYY HH:mm') {
  const date = dayjs.utc(utcIso);
  return date.isValid()
    ? date.tz(VN_TIMEZONE).locale('vi').format(pattern)
    : '';
}

/** Kích thước rộng × sâu × cao, đơn vị cm. */
export function formatDimensionsCm(
  width: number,
  depth: number,
  height: number,
) {
  const sides = [width, depth, height].map((side) =>
    numberFormatter.format(side),
  );
  return `${sides.join(`${NBSP}×${NBSP}`)}${NBSP}cm`;
}
