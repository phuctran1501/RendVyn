'use client';

import { useCallback, useEffect, useState } from 'react';
import { HERO_IMAGE_WAIT_MS } from '@/constants/home';

/**
 * Cảnh 1 chỉ bắt đầu chạy khi ảnh tối đã tải xong, chờ tối đa HERO_IMAGE_WAIT_MS để không bị kẹt.
 * Mọi mốc thời gian của cảnh tính từ lúc `started` thành true.
 */
export function useIntroStart() {
  const [started, setStarted] = useState(false);
  const start = useCallback(() => setStarted(true), []);

  useEffect(() => {
    const timer = window.setTimeout(start, HERO_IMAGE_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [start]);

  return { started, onImageLoad: start };
}
