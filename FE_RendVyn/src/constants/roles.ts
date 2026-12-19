export const USER_ROLE = {
  GUEST: 'GUEST',
  CUSTOMER: 'CUSTOMER',
  SELLER: 'SELLER',
  ADMIN: 'ADMIN',
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

export const USER_ROLE_LABEL: Record<UserRole, string> = {
  GUEST: 'Khách vãng lai',
  CUSTOMER: 'Khách hàng',
  SELLER: 'Nhà bán hàng',
  ADMIN: 'Quản trị viên',
};
