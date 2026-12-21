import { ROUTES } from '@/constants/routes';

// Nội dung minh hoạ của mục "Bốn câu hỏi trước khi xuống tiền" ở trang chủ.
// Số liệu (lối đi, kích thước kiện) là số của phòng mẫu, không lấy từ API.

export type BuyingTabId = 'fit' | 'colors' | 'delivery' | 'household';

export const BUYING_TITLE = 'Bốn câu hỏi trước khi xuống tiền';

export const BUYING_TABS: readonly { id: BuyingTabId; label: string }[] = [
  { id: 'fit', label: 'Có vừa không, đặt ở đâu?' },
  { id: 'colors', label: 'Màu nào đi với màu nào?' },
  { id: 'delivery', label: 'Ai giao, bao giờ tới?' },
  { id: 'household', label: 'Có hợp với nhà mình không?' },
];

export const BUYING_FIT_LINES: readonly {
  tone: 'ok' | 'info';
  text: string;
}[] = [
  { tone: 'ok', text: 'Vừa phòng khách, còn lối đi 85 cm' },
  { tone: 'ok', text: 'Lọt thang máy, kiện 110 × 60 × 20 cm' },
  { tone: 'info', text: 'Theo thông tin shop cung cấp' },
];

export const BUYING_COLORS_TEXT =
  'Cùng một phòng, cùng một ánh sáng, ba bảng màu đặt cạnh nhau. Vải và gỗ giữ đúng màu ảnh shop gửi.';

export const BUYING_HOUSEHOLD = {
  question: 'Nhà bạn có trẻ nhỏ hoặc người lớn tuổi không?',
  note: 'Trả lời để RENDVYN lưu ý đúng chỗ cho nhà bạn.',
  warning: 'Mặt bàn chữ nhật có góc nhọn ngang tầm trẻ nhỏ.',
  linkLabel: 'Xem mẫu bo tròn',
  // TODO: khi API có thuộc tính "góc bo tròn" thì dẫn thẳng tới bộ lọc đó thay vì tìm kiếm.
  linkHref: `${ROUTES.PRODUCTS}?q=${encodeURIComponent('bàn tròn')}`,
  reminder: 'Nhớ chừa lối đi ít nhất 60 cm quanh bàn để đi lại thoải mái.',
} as const;
