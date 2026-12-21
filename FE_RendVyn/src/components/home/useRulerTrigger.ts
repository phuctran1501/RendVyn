'use client';

import { useInView, useReducedMotion } from 'framer-motion';
import { useRef, useState, useSyncExternalStore, type FocusEvent } from 'react';

const HOVER_QUERY = '(hover: hover) and (pointer: fine)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(HOVER_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/**
 * Điều khiển thước đo của thẻ: máy có chuột thì chạy khi hover hoặc focus,
 * máy cảm ứng chạy một lần khi thẻ cuộn vào màn hình, giảm chuyển động thì hiện sẵn.
 */
export function useRulerTrigger() {
  const ref = useRef<HTMLElement>(null);
  const canHover = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(HOVER_QUERY).matches,
    () => false,
  );
  const reduced = useReducedMotion() ?? false;
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const shown = canHover ? hovered || focused : inView;

  return {
    ref,
    shown,
    reduced,
    handlers: {
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => setHovered(false),
      onFocus: () => setFocused(true),
      onBlur: (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      },
    },
  };
}
