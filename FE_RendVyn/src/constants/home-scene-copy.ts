import { HERO_PALETTE_SCENE } from '@/constants/home-palette';
import { HERO_PLAN_PANEL } from '@/constants/home-plan';

export interface HeroSceneCopyItem {
  id: string;
  title: string;
  subtitle?: string;
  /** Khoảng p hiện ra (opacity và trôi lên) và khoảng p tắt đi. */
  enter: readonly [from: number, to: number];
  exit: readonly [from: number, to: number];
  /** Độ trôi lên (px) khi hiện. */
  lift: number;
  /** Desktop: giới hạn bề rộng để không chạm bảng nổi bên phải. */
  avoidPanel?: boolean;
  /** `panel`: chữ nằm trong bảng bên phải (HeroShopPanel), không ở khu chữ bên trái. */
  placement?: 'panel';
  /** Nút kèm dưới chữ. */
  action?: 'try-room';
}

/** Chữ các cảnh sau cảnh 1 (cảnh 1 có chữ riêng chạy theo thời gian). */
export const HERO_SCENE_COPY: readonly HeroSceneCopyItem[] = [
  {
    id: 'canh-2',
    title: 'Từng món tự tìm chỗ của mình',
    subtitle: 'Đúng kích thước thật, đo tới từng cm.',
    enter: [0.98, 1.14],
    exit: [2.24, 2.34],
    lift: 24,
  },
  {
    id: 'canh-3',
    title: 'Đổi màu cả phòng trong một chạm',
    subtitle: 'Vải và gỗ đổi cùng lúc, ánh sáng giữ nguyên.',
    enter: HERO_PALETTE_SCENE.enter,
    exit: HERO_PALETTE_SCENE.exit,
    lift: HERO_PALETTE_SCENE.lift,
    avoidPanel: true,
  },
  {
    id: 'canh-5',
    title: 'Nhìn từ trên xuống, rõ shop nào giao món nào',
    subtitle: 'Sáu món, ba shop. Phí giao tính riêng từng shop.',
    enter: HERO_PLAN_PANEL.enter,
    exit: HERO_PLAN_PANEL.exit,
    lift: HERO_PLAN_PANEL.lift,
    placement: 'panel',
  },
  {
    id: 'canh-6',
    title: 'Căn phòng này xong rồi.\nGiờ tới phòng của bạn.',
    enter: [4.45, 4.6],
    // Không tắt: giữ tới hết đoạn mở đầu.
    exit: [9, 10],
    lift: 24,
    action: 'try-room',
  },
];
