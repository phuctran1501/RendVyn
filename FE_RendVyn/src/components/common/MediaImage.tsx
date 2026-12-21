'use client';

import { ImageOff } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface MediaImageProps {
  src: string | null | undefined;
  alt: string;
  /** Đặt tỷ lệ khung ở đây, ví dụ aspect-square. */
  className?: string;
  loading?: 'eager' | 'lazy';
}

/** Ảnh lấp đầy khung, thiếu ảnh hoặc tải lỗi thì giữ khung trung tính. */
export function MediaImage({ src, alt, className, loading }: MediaImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const isBroken = !src || failedSrc === src;

  return (
    <div className={cn('relative overflow-hidden bg-surface', className)}>
      {isBroken ? (
        <div
          role="img"
          aria-label={alt}
          className="flex size-full items-center justify-center border border-line text-muted"
        >
          <ImageOff aria-hidden strokeWidth={1.5} className="size-6" />
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          loading={loading}
          onError={() => setFailedSrc(src)}
          className="object-cover"
        />
      )}
    </div>
  );
}
