'use client';

import { motion } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useRef } from 'react';
import type { ProductSummary } from '@/api/catalogApi';
import { MediaImage } from '@/components/common/MediaImage';
import { Button } from '@/components/ui/button';
import { HOME_RULER_EASE } from '@/constants/home-product';
import { ROUTES } from '@/constants/routes';
import { formatPriceFrom } from '@/utils/product';
import { HoverGlow } from './HoverGlow';
import { ProductRulers } from './ProductRulers';
import { useHomeAddToCart } from './useHomeAddToCart';
import { useRulerTrigger } from './useRulerTrigger';

interface HomeProductCardProps {
  product: ProductSummary;
}

/** Thẻ sản phẩm trang chủ: thước đo chạy ra khi hover, nút thêm giỏ có ảnh bay vào giỏ. */
export function HomeProductCard({ product }: HomeProductCardProps) {
  const { ref, shown, reduced, handlers } = useRulerTrigger();
  const imageBox = useRef<HTMLDivElement>(null);
  const getImage = useCallback(
    () => imageBox.current?.querySelector('img') ?? null,
    [],
  );
  const { add, isVisible, isPending, isAdded } = useHomeAddToCart(
    product,
    getImage,
    reduced,
  );

  const { dimensionsCm, shop } = product;
  const stock = product.isInStock ? 'Còn hàng' : 'Hết hàng';

  return (
    <article
      ref={ref}
      {...handlers}
      className="flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card transition-shadow duration-200 hover:shadow-card-hover focus-within:shadow-card-hover"
    >
      <Link
        href={ROUTES.PRODUCT_DETAIL(product.slug)}
        className="group flex flex-1 flex-col focus-visible:outline-none"
      >
        <div
          ref={imageBox}
          className="relative aspect-[1/0.92] overflow-hidden bg-surface"
        >
          <motion.div
            className="absolute inset-0"
            animate={
              shown && !reduced
                ? { y: '-1.5%', scale: 1.02 }
                : { y: '0%', scale: 1 }
            }
            transition={{ duration: 0.7, ease: HOME_RULER_EASE }}
          >
            <MediaImage
              src={product.thumbnailUrl}
              alt={product.name}
              loading="lazy"
              className="size-full [&_img]:object-contain [&_img]:p-[12%]"
            />
          </motion.div>
          {dimensionsCm && (
            <ProductRulers
              widthCm={dimensionsCm.widthCm}
              heightCm={dimensionsCm.heightCm}
              shown={shown}
              still={reduced}
            />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-5 pb-3">
          <p className="text-title text-ink-strong">
            {formatPriceFrom(product)}
          </p>
          <h3 className="line-clamp-2 text-body font-semibold text-ink-strong">
            {product.name}
          </h3>
          {dimensionsCm && (
            <p className="text-label text-muted">
              {dimensionsCm.widthCm} × {dimensionsCm.depthCm} ×{' '}
              {dimensionsCm.heightCm} cm
            </p>
          )}
          <p className="text-label text-muted">
            {stock} · {shop.name}
          </p>
        </div>
      </Link>
      {isVisible && (
        <div className="px-5 pb-5">
          <Button
            variant="secondary"
            className="relative w-full overflow-hidden [&_svg]:relative"
            disabled={!product.isInStock}
            isLoading={isPending}
            aria-label={`Thêm ${product.name} vào giỏ hàng`}
            onClick={add}
          >
            <HoverGlow />
            {!isPending && <ShoppingCart aria-hidden strokeWidth={1.5} />}
            <span className="relative">
              {!product.isInStock
                ? 'Hết hàng'
                : isAdded
                  ? 'Đã thêm vào giỏ'
                  : 'Thêm vào giỏ'}
            </span>
          </Button>
        </div>
      )}
    </article>
  );
}
