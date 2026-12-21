import { useLayoutEffect, useRef, useState } from 'react';
import { fitPriceTag, type Fit } from '@/components/home/hero/price-tag-fit';
import {
  HERO_PRICE_TAGS,
  HERO_PRICE_TAG_FX,
} from '@/constants/home-price-tags';

const NARROW_MAX_WIDTH = 900;

/** Đo khung phòng và chữ tiêu đề để canh từng nhãn giá (trượt, hạ, ẩn) sau mỗi lần đổi kích thước. */
export function usePriceTagFits(scale: number) {
  const rootRef = useRef<HTMLDivElement>(null);
  const labels = useRef<Record<string, HTMLAnchorElement | null>>({});
  const sizes = useRef<Record<string, { w: number; h: number }>>({});
  const [narrow, setNarrow] = useState(false);
  const [fits, setFits] = useState<Record<string, Fit>>({});

  useLayoutEffect(() => {
    const root = rootRef.current;
    const box = root?.closest<HTMLElement>('[data-hero-room]');
    if (!root || !box) return;
    const fx = HERO_PRICE_TAG_FX;

    const measure = () => {
      const isNarrow = window.innerWidth <= NARROW_MAX_WIDTH;
      const cw = box.clientWidth;
      const ch = box.clientHeight;
      const fw = root.offsetWidth;
      const fh = root.offsetHeight;
      const left = isNarrow ? fx.safeLeftNarrow : fx.safeLeft;
      const right = cw - fx.safeRight;
      const next: Record<string, Fit> = {};
      const boxRect = box.getBoundingClientRect();
      const copyNode = document.querySelector<HTMLElement>('[data-hero-copy]');
      // Bỏ phần trôi (translate) đang chạy để lấy vị trí bố cục thật; chỉ tính từng dòng chữ và nút, không tính cả khối.
      const lift = copyNode
        ? new DOMMatrix(getComputedStyle(copyNode).transform).m42
        : 0;
      const parts: DOMRect[] = [];
      const title = copyNode?.querySelector('[data-hero-copy-text]');
      if (title) {
        const range = document.createRange();
        range.selectNodeContents(title);
        parts.push(...Array.from(range.getClientRects()));
      }
      const button = copyNode?.querySelector('button');
      if (button) parts.push(button.getBoundingClientRect());
      const copies = parts
        .filter((rect) => rect.width > 0)
        .map((rect) => ({
          left: rect.left - boxRect.left,
          right: rect.right - boxRect.left,
          top: rect.top - boxRect.top - lift,
          bottom: rect.bottom - boxRect.top - lift,
        }));

      HERO_PRICE_TAGS.forEach((tag) => {
        const node = labels.current[tag.layer];
        if (node && node.offsetWidth > 0) {
          sizes.current[tag.layer] = {
            w: node.offsetWidth,
            h: node.offsetHeight,
          };
        }
        const size = sizes.current[tag.layer];
        if (!size) return;
        const [x, y] = isNarrow && tag.narrowDot ? tag.narrowDot : tag.dot;
        const dx = cw / 2 + (x / 100 - 0.5) * fw * scale;
        const dy = ch / 2 + (y / 100 - 0.5) * fh * scale;
        const fit = fitPriceTag({
          dx,
          dy,
          size,
          scale,
          bounds: { left, right, top: fx.safeTop, bottom: ch - fx.safeBottom },
          copies,
        });
        next[tag.layer] = fit;
        if (fit.rect) copies.push(fit.rect);
      });
      setNarrow(isNarrow);
      setFits(next);
    };

    // Lần gọi đầu của ResizeObserver chạy trước khi vẽ nên nhãn không nháy sai chỗ.
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [scale]);

  return { rootRef, labels, narrow, fits };
}
