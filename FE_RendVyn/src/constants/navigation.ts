import {
  BadgePercent,
  Bell,
  Box,
  ClipboardList,
  CreditCard,
  Flag,
  FolderTree,
  Heart,
  House,
  LayoutDashboard,
  LayoutGrid,
  MapPin,
  Package,
  PackageCheck,
  Scale,
  ShoppingCart,
  Store,
  Undo2,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { USER_ROLE, type UserRole } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Chỉ hiện khi tài khoản có vai trò này. Bỏ trống thì luôn hiện. */
  role?: UserRole;
}

const { CUSTOMER } = USER_ROLE;

export const BOTTOM_NAV: NavItem[] = [
  { href: ROUTES.HOME, label: 'Trang chủ', icon: House },
  { href: ROUTES.PRODUCTS, label: 'Danh mục', icon: LayoutGrid },
  { href: ROUTES.ROOMS, label: 'Phòng 3D', icon: Box },
  { href: ROUTES.CART, label: 'Giỏ hàng', icon: ShoppingCart },
  { href: ROUTES.ACCOUNT, label: 'Tài khoản', icon: User },
];

export const ACCOUNT_NAV: NavItem[] = [
  { href: ROUTES.ACCOUNT, label: 'Hồ sơ', icon: User },
  { href: ROUTES.NOTIFICATIONS, label: 'Thông báo', icon: Bell },
  {
    href: ROUTES.ORDERS,
    label: 'Đơn hàng',
    icon: ClipboardList,
    role: CUSTOMER,
  },
  { href: ROUTES.RETURNS, label: 'Trả hàng', icon: Undo2, role: CUSTOMER },
  { href: ROUTES.DISPUTES, label: 'Tranh chấp', icon: Scale, role: CUSTOMER },
  { href: ROUTES.ADDRESSES, label: 'Địa chỉ', icon: MapPin, role: CUSTOMER },
  { href: ROUTES.WISHLIST, label: 'Yêu thích', icon: Heart, role: CUSTOMER },
];

export const SELLER_NAV: NavItem[] = [
  { href: ROUTES.SELLER, label: 'Tổng quan', icon: LayoutDashboard },
  { href: ROUTES.SELLER_PRODUCTS, label: 'Sản phẩm', icon: Package },
  { href: ROUTES.SELLER_ORDERS, label: 'Đơn hàng', icon: ClipboardList },
  { href: ROUTES.SELLER_RETURNS, label: 'Trả hàng', icon: Undo2 },
  { href: ROUTES.SELLER_DISPUTES, label: 'Tranh chấp', icon: Scale },
  { href: ROUTES.SELLER_PROMOTIONS, label: 'Mã giảm giá', icon: BadgePercent },
  { href: ROUTES.SELLER_SHOP, label: 'Hồ sơ cửa hàng', icon: Store },
];

export const ADMIN_NAV: NavItem[] = [
  { href: ROUTES.ADMIN, label: 'Tổng quan', icon: LayoutDashboard },
  { href: ROUTES.ADMIN_PRODUCTS, label: 'Sản phẩm', icon: PackageCheck },
  { href: ROUTES.ADMIN_REVIEWS, label: 'Đánh giá', icon: Flag },
  { href: ROUTES.ADMIN_SHOPS, label: 'Cửa hàng', icon: Store },
  { href: ROUTES.ADMIN_DISPUTES, label: 'Tranh chấp', icon: Scale },
  { href: ROUTES.ADMIN_ORDERS, label: 'Đơn hàng', icon: ClipboardList },
  { href: ROUTES.ADMIN_PAYMENTS, label: 'Thanh toán', icon: CreditCard },
  { href: ROUTES.ADMIN_USERS, label: 'Tài khoản', icon: Users },
  {
    href: ROUTES.ADMIN_CATALOG,
    label: 'Danh mục, thương hiệu',
    icon: FolderTree,
  },
  { href: ROUTES.ADMIN_PROMOTIONS, label: 'Khuyến mãi', icon: BadgePercent },
  { href: ROUTES.ADMIN_SAMPLE_ROOMS, label: 'Không gian 3D mẫu', icon: Box },
];

// Trang gốc của mỗi vùng là tiền tố của mọi trang con nên phải so khớp chính xác.
const EXACT_MATCH: string[] = [
  ROUTES.HOME,
  ROUTES.ACCOUNT,
  ROUTES.SELLER,
  ROUTES.ADMIN,
];

export function isNavItemActive(href: string, pathname: string) {
  if (pathname === href) return true;
  return !EXACT_MATCH.includes(href) && pathname.startsWith(`${href}/`);
}
