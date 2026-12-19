import { Badge } from '@/components/ui/badge';
import {
  DISPUTE_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  PRODUCT_STATUS,
  REFUND_STATUS,
  RETURN_REQUEST_STATUS,
  ROOM_SPACE_STATUS,
  SHOP_APPROVAL_STATUS,
  USER_STATUS,
  type StatusMeta,
} from '@/constants/statuses';

const STATUS_GROUPS = {
  user: USER_STATUS,
  shop: SHOP_APPROVAL_STATUS,
  product: PRODUCT_STATUS,
  order: ORDER_STATUS,
  payment: PAYMENT_STATUS,
  refund: REFUND_STATUS,
  returnRequest: RETURN_REQUEST_STATUS,
  dispute: DISPUTE_STATUS,
  room: ROOM_SPACE_STATUS,
} as const;

type StatusGroups = typeof STATUS_GROUPS;

/** Ghép đúng cặp type và status, ví dụ type="order" chỉ nhận OrderStatus. */
type StatusBadgeProps = {
  [Group in keyof StatusGroups]: {
    type: Group;
    status: keyof StatusGroups[Group];
  };
}[keyof StatusGroups] & { className?: string };

export function StatusBadge({ type, status, className }: StatusBadgeProps) {
  const group: Record<string, StatusMeta> = STATUS_GROUPS[type];
  // BE có thể thêm trạng thái trước khi FE cập nhật: hiện mã gốc thay vì làm hỏng trang.
  const { label, tone } = group[status] ?? { label: status, tone: 'neutral' };

  return (
    <Badge tone={tone} className={className}>
      {label}
    </Badge>
  );
}
