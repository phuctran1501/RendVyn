'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { ProductSummary } from '@/api/catalogApi';
import { ProductDimensionTag } from '@/components/catalog/ProductDimensionTag';
import { MediaImage } from '@/components/common/MediaImage';
import { Badge } from '@/components/ui/badge';
import { ROUTES } from '@/constants/routes';
import { useMotionPreset } from '@/hooks/useMotionPreset';
import { formatPriceFrom } from '@/utils/product';

interface ProductCardProps {
  product: ProductSummary;
  /** Hàng nút cuối thẻ, ví dụ yêu thích và so sánh. */
  actions?: ReactNode;
}

export function ProductCard({ product, actions }: ProductCardProps) {
  const lift = useMotionPreset('lift');
  const { name, slug, dimensionsCm, shop } = product;

  return (
    <motion.article
      variants={lift}
      initial="visible"
      animate="visible"
      whileHover="hover"
      className="relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition-shadow duration-200 focus-within:ring-2 focus-within:ring-primary-light hover:shadow-card-hover"
    >
      <MediaImage
        src={product.thumbnailUrl}
        alt={name}
        className="aspect-square"
      />
      {!product.isInStock && (
        <Badge className="absolute top-2 left-2">Hết hàng</Badge>
      )}
      <div className="flex flex-1 flex-col gap-2 p-3 md:p-4">
        <h3 className="font-semibold">
          {/* Vùng bấm phủ cả thẻ, hàng nút nằm lớp trên. */}
          <Link
            href={ROUTES.PRODUCT_DETAIL(slug)}
            title={name}
            className="line-clamp-2 break-words after:absolute after:inset-0 focus-visible:outline-none"
          >
            {name}
          </Link>
        </h3>
        <p className="font-bold text-primary">{formatPriceFrom(product)}</p>
        {dimensionsCm && <ProductDimensionTag {...dimensionsCm} />}
        <p className="mt-auto truncate text-label text-muted" title={shop.name}>
          {shop.name}
        </p>
      </div>
      {actions && (
        <div className="relative z-10 flex items-center justify-between border-t border-line px-2 py-1">
          {actions}
        </div>
      )}
    </motion.article>
  );
}
