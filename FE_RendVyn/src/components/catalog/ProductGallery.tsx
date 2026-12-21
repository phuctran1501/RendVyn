'use client';

import { Box } from 'lucide-react';
import { useState } from 'react';
import type { ProductMedia } from '@/api/catalogApi';
import { MediaImage } from '@/components/common/MediaImage';
import { cn } from '@/lib/utils';

interface ProductGalleryProps {
  productName: string;
  media: ProductMedia[];
  selectedVariantId: string | undefined;
}

const TAB_CLASS =
  'min-h-11 flex-1 cursor-pointer rounded-full px-4 text-label transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none';

export function ProductGallery({
  productName,
  media,
  selectedVariantId,
}: ProductGalleryProps) {
  const [isModelView, setIsModelView] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const images = media
    .filter(
      ({ mediaType, variantId }) =>
        mediaType === 'IMAGE' &&
        (!variantId || variantId === selectedVariantId),
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const hasModel = media.some(({ mediaType }) => mediaType === 'MODEL_3D');
  const current = images.find(({ id }) => id === selectedId) ?? images[0];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {hasModel && (
        <div
          role="group"
          aria-label="Kiểu xem sản phẩm"
          className="flex gap-1 rounded-full border border-line bg-white p-1"
        >
          {[
            { label: 'Ảnh', isModel: false },
            { label: 'Mô hình 3D', isModel: true },
          ].map(({ label, isModel }) => (
            <button
              key={label}
              type="button"
              aria-pressed={isModelView === isModel}
              onClick={() => setIsModelView(isModel)}
              className={cn(
                TAB_CLASS,
                isModelView === isModel
                  ? 'bg-primary-100 text-primary'
                  : 'text-muted hover:bg-primary-50',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {isModelView && hasModel ? (
        // TODO: thay bằng trình xem 3D ở T-34 (ADR-0012).
        <div className="flex aspect-square flex-col items-center justify-center gap-3 rounded-card border border-line bg-surface p-6 text-center text-muted">
          <Box aria-hidden strokeWidth={1.5} className="size-6" />
          <p>Trình xem mô hình 3D đang được hoàn thiện.</p>
        </div>
      ) : (
        <>
          <MediaImage
            src={current?.url}
            alt={productName}
            loading="eager"
            className="aspect-square rounded-card"
          />
          {images.length > 1 && (
            <ul className="flex gap-2 overflow-x-auto p-1">
              {images.map((image, index) => (
                <li key={image.id} className="shrink-0">
                  <button
                    type="button"
                    aria-label={`Xem ảnh ${index + 1}`}
                    aria-pressed={image.id === current?.id}
                    onClick={() => setSelectedId(image.id)}
                    className={cn(
                      'block cursor-pointer overflow-hidden rounded-control border-2 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none',
                      image.id === current?.id
                        ? 'border-primary'
                        : 'border-line',
                    )}
                  >
                    <MediaImage src={image.url} alt="" className="size-16" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
