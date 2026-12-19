export const QUERY_KEYS = {
  /** Tiền tố chung: invalidate khóa này làm mới cả danh sách lẫn số chưa đọc. */
  NOTIFICATIONS: ['notifications'],
  NOTIFICATIONS_UNREAD: ['notifications', 'unread-count'],
} as const;
