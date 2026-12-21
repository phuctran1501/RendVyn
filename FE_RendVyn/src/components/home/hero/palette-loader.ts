import { HERO_LAYERS } from '@/constants/home-layers';
import { heroLayerSrc, type HeroPaletteId } from '@/constants/home-palette';

const cache = new Map<HeroPaletteId, Promise<void>>();

/** Tải sẵn ảnh các món của một bảng màu vào cache trình duyệt (chỉ gọi ở client). Lỗi tải vẫn coi là xong để không kẹt. */
export function preloadPalette(palette: HeroPaletteId): Promise<void> {
  const cached = cache.get(palette);
  if (cached) return cached;
  const loading = Promise.all(
    HERO_LAYERS.map(
      (layer) =>
        new Promise<void>((resolve) => {
          const image = new Image();
          image.onload = () => resolve();
          image.onerror = () => resolve();
          image.src = heroLayerSrc(palette, layer.name).src;
        }),
    ),
  ).then(() => undefined);
  cache.set(palette, loading);
  return loading;
}
