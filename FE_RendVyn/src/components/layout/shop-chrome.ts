import { ROUTES } from '@/constants/routes';

interface ShopChrome {
  header: 'full' | 'floating' | 'minimal' | 'none';
  hasFooter: boolean;
  hasBottomNav: boolean;
}

// Khớp bảng Layout trong page-map.md và mục 5 DESIGN_SYSTEM.md.
const DEFAULT_CHROME: ShopChrome = {
  header: 'full',
  hasFooter: true,
  hasBottomNav: true,
};
const MINIMAL_CHROME: ShopChrome = {
  header: 'minimal',
  hasFooter: false,
  hasBottomNav: false,
};
const MINIMAL_ROUTES: string[] = [
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.FORBIDDEN,
  ROUTES.CHECKOUT,
  ROUTES.CHECKOUT_RESULT,
];

const isRoomStudio = (pathname: string) =>
  pathname !== ROUTES.ROOM_NEW && /^\/rooms\/[^/]+$/.test(pathname);

export function getShopChrome(pathname: string): ShopChrome {
  if (pathname === ROUTES.HOME) {
    return { header: 'floating', hasFooter: true, hasBottomNav: true };
  }
  if (MINIMAL_ROUTES.includes(pathname)) return MINIMAL_CHROME;
  if (pathname === ROUTES.SAMPLE_ROOMS) {
    return { header: 'full', hasFooter: false, hasBottomNav: false };
  }
  // Studio 3D tràn màn hình, nút quay lại nằm trong trang.
  if (isRoomStudio(pathname)) {
    return { header: 'none', hasFooter: false, hasBottomNav: false };
  }
  return DEFAULT_CHROME;
}
