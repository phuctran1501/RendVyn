'use client';

import type { MotionValue } from 'framer-motion';
import { HeroPriceTag } from '@/components/home/hero/HeroPriceTag';
import { usePriceTagFits } from '@/components/home/hero/usePriceTagFits';
import { HERO_PRICE_TAGS } from '@/constants/home-price-tags';

/**
 * Cảnh 6: 6 nhãn giá bật lên lần lượt theo p, đi theo phòng (đặt trong khung phòng 2:1).
 * `scale` là độ phóng cuối của khung phòng (zoom camera, 1 ở bản tĩnh). Sau mỗi lần đổi kích thước,
 * nhãn tự canh theo trạng thái cuối: trượt ngang cho khỏi tràn thước cảnh hoặc mép phải, và ẩn nếu kim
 * không còn nằm trong nhãn hoặc chấm nằm ngoài vùng nhìn thấy.
 */
export function HeroPriceTags({
  p,
  scale,
}: {
  p: MotionValue<number>;
  scale: number;
}) {
  const { rootRef, labels, narrow, fits } = usePriceTagFits(scale);

  return (
    <div ref={rootRef} className="pointer-events-none absolute inset-0 z-30">
      {HERO_PRICE_TAGS.map((tag, index) => (
        <HeroPriceTag
          key={tag.layer}
          tag={tag}
          index={index}
          p={p}
          dot={narrow && tag.narrowDot ? tag.narrowDot : tag.dot}
          fit={fits[tag.layer]}
          labelRef={(node) => {
            labels.current[tag.layer] = node;
          }}
        />
      ))}
    </div>
  );
}
