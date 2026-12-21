// Class dùng chung trong khung giao diện.
export const CONTAINER_CLASS = 'mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8';

export const ICON_BUTTON_CLASS =
  'relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none';

/** Thanh hành động dính ngay trên BottomNav (cao 4rem, viền 1px, vùng an toàn), từ md nằm sát đáy. */
export const ABOVE_BOTTOM_NAV_CLASS =
  'sticky bottom-[calc(4rem+1px+env(safe-area-inset-bottom))] z-20 md:bottom-4';
