import { HERO_FLIP } from '@/constants/home-plan';
import { easeInOut, lerp, seg } from '@/components/home/hero/scroll-math';
import { HERO_CAMERA } from '@/constants/home';

/** Zoom camera theo p: vào ở cảnh 1, thu về ở cảnh 2, rồi zoom nhẹ cuối cảnh 2. */
export function cameraZoom(p: number) {
  const intro =
    1 + (HERO_CAMERA.introZoom - 1) * easeInOut(seg(p, ...HERO_CAMERA.intro));
  const pulled = lerp(intro, 1, easeInOut(seg(p, ...HERO_CAMERA.pullBack)));
  return lerp(
    pulled,
    HERO_CAMERA.settleZoom,
    easeInOut(seg(p, ...HERO_CAMERA.settle)),
  );
}

/** Tiến độ ngả phòng thành mặt bằng (cảnh 4): 0 là phòng, 1 là mặt bằng. Đoạn quay về chạy ngược lại. */
export function flipProgress(p: number) {
  return (
    easeInOut(seg(p, ...HERO_FLIP.into)) *
    (1 - easeInOut(seg(p, ...HERO_FLIP.back)))
  );
}
