'use client';

import { Scale } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { ProductDetail, ProductVariant } from '@/api/catalogApi';
import { ProductDimensionTag } from '@/components/catalog/ProductDimensionTag';
import { VariantSelector } from '@/components/catalog/VariantSelector';
import { WishlistButton } from '@/components/catalog/WishlistButton';
import { NumberField } from '@/components/common/NumberField';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { formatVnd } from '@/utils/format';
import { buildCompareUrl, formatRating } from '@/utils/product';

interface ProductInfoProps {
  product: ProductDetail;
  variant: ProductVariant | undefined;
  onSelectVariant: (variantId: string) => void;
  quantity: string;
  quantityError: string | undefined;
  onQuantityChange: (quantity: string) => void;
  /** Hai nút mua hàng, trên điện thoại nằm ở ProductActionBar. */
  actions: ReactNode;
}

export function ProductInfo({
  product,
  variant,
  onSelectVariant,
  quantity,
  quantityError,
  onQuantityChange,
  actions,
}: ProductInfoProps) {
  const stock = variant?.availableStock ?? 0;

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <header className="flex flex-col gap-2">
        <p className="text-label text-muted">
          {[product.category.name, product.brand?.name]
            .filter(Boolean)
            .join(', ')}
        </p>
        <h1 className="text-headline break-words text-ink-strong">
          {product.name}
        </h1>
        {product.reviewCount > 0 && product.averageRating !== null && (
          <p className="text-muted">
            {formatRating(product.averageRating)} từ {product.reviewCount} đánh
            giá
          </p>
        )}
        {variant && (
          <p className="text-headline text-primary">
            {formatVnd(variant.priceVnd)}
          </p>
        )}
      </header>

      {variant && (
        <ProductDimensionTag
          widthCm={variant.widthCm}
          depthCm={variant.depthCm}
          heightCm={variant.heightCm}
          className="max-w-xs"
        />
      )}

      <VariantSelector
        variants={product.variants}
        selectedId={variant?.id}
        onSelect={onSelectVariant}
      />

      <div className="flex flex-col gap-2">
        <div className="max-w-40">
          <NumberField
            label="Số lượng"
            value={quantity}
            disabled={stock === 0}
            error={quantityError}
            onChange={(event) => onQuantityChange(event.target.value)}
          />
        </div>
        <p role="status" className="text-label text-muted">
          {stock > 0
            ? `Còn ${stock.toLocaleString('vi-VN')} sản phẩm`
            : 'Hết hàng'}
        </p>
      </div>

      <div className="hidden flex-wrap gap-3 md:flex">{actions}</div>
      <div className="flex flex-wrap gap-3">
        <WishlistButton
          productId={product.id}
          productName={product.name}
          variant="full"
        />
        <Button asChild variant="secondary">
          <Link href={buildCompareUrl([product.id])}>
            <Scale aria-hidden strokeWidth={1.5} />
            So sánh
          </Link>
        </Button>
      </div>

      <p className="border-t border-line pt-4">
        <span className="text-muted">Cửa hàng: </span>
        <Link
          href={ROUTES.SHOP_DETAIL(product.shop.slug)}
          prefetch={false}
          className="inline-flex min-h-11 items-center font-semibold break-words text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
        >
          {product.shop.name}
        </Link>
      </p>
    </div>
  );
}
