/** Class bố cục dùng chung giữa bản động và bản tĩnh (giảm chuyển động) của hero. */

/** Vùng phòng: 56% phía trên ở màn hẹp, phủ kín khung ở desktop. Là container size cho khung 2:1. */
export const HERO_ROOM_BOX_CLASS =
  'absolute inset-x-0 top-0 h-[56%] overflow-hidden [container-type:size] min-[901px]:h-full';

/** Vùng chữ cảnh 1: nền đặc phía dưới ở màn hẹp, trái trên ở desktop. */
export const HERO_COPY_BOX_CLASS =
  'absolute inset-x-0 top-[56%] bottom-0 z-20 overflow-y-auto bg-surface p-3 min-[901px]:inset-x-auto min-[901px]:top-[max(16%,112px)] min-[901px]:bottom-auto min-[901px]:left-[max(5.5rem,24%)] min-[901px]:w-[min(46rem,70%)] min-[901px]:overflow-visible min-[901px]:bg-transparent min-[901px]:p-0';

/** Hộp mặt bằng cảnh 4 và 5: cột trái của cụm căn giữa tối đa 1500px (cột shop ở HeroShopPanel). */
export const HERO_PLAN_BOX_CLASS =
  'absolute inset-x-3 top-[72px] bottom-3 min-[901px]:inset-auto min-[901px]:top-[104px] min-[901px]:bottom-4 min-[901px]:my-auto min-[901px]:h-fit min-[901px]:left-[calc((100%-min(100%,1500px))/2+6rem)] min-[901px]:w-[calc(min(100%,1500px)-6rem-2rem-var(--hero-gap)-var(--hero-panel))]';
