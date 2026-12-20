import type { Variants } from 'framer-motion';

// Preset khớp mục 10 trong DESIGN_SYSTEM.md, thời lượng tính bằng giây.
// Component dùng qua hook useMotionPreset để tôn trọng chế độ giảm chuyển động.
// Preset scene chạy theo vị trí cuộn nên không có thời lượng, xem SCENE_RANGE.
export const MOTION_DURATION = {
  fade: 0.15,
  lift: 0.2,
  slidePanel: 0.25,
  added: 0.2,
  reveal: 0.6,
} as const;

export type MotionPreset = keyof typeof MOTION_DURATION;

const transitionOf = (preset: MotionPreset) => ({
  duration: MOTION_DURATION[preset],
  ease: 'easeOut' as const,
});

export const MOTION_PRESETS: Record<MotionPreset, Variants> = {
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: transitionOf('fade') },
    exit: { opacity: 0, transition: transitionOf('fade') },
  },
  lift: {
    visible: { y: 0, transition: transitionOf('lift') },
    hover: { y: -2, transition: transitionOf('lift') },
  },
  slidePanel: {
    hidden: { y: '100%' },
    visible: { y: 0, transition: transitionOf('slidePanel') },
    exit: { y: '100%', transition: transitionOf('slidePanel') },
  },
  added: {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: transitionOf('added') },
    exit: { opacity: 0, transition: transitionOf('added') },
  },
  reveal: {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: transitionOf('reveal') },
  },
};

/** Khi giảm chuyển động: reveal đứng yên, preset còn lại chỉ đổi độ mờ. */
export const REDUCED_MOTION_PRESETS: Record<MotionPreset, Variants> = {
  fade: MOTION_PRESETS.fade,
  lift: { visible: {}, hover: {} },
  slidePanel: MOTION_PRESETS.fade,
  added: MOTION_PRESETS.fade,
  reveal: { hidden: {}, visible: {} },
};

/** Preset scene: cảnh ở hero phóng nhẹ khi cuộn từ đầu tới hết khối. Giảm chuyển động thì đứng yên. */
export const SCENE_RANGE = { progress: [0, 1], scale: [1, 1.08] };
