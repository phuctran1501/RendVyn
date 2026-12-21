'use client';

import { Box } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ProductDetail } from '@/api/catalogApi';
import { AddToCartButton } from '@/components/catalog/AddToCartButton';
import { ProductActionBar } from '@/components/catalog/ProductActionBar';
import { ProductGallery } from '@/components/catalog/ProductGallery';
import { ProductInfo } from '@/components/catalog/ProductInfo';
import { ProductReviewsSection } from '@/components/catalog/ProductReviewsSection';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { useAddToCart } from '@/hooks/useAddToCart';
import { useCustomerAction } from '@/hooks/useCustomerAction';
import { isVariantBuyable } from '@/utils/product';

function getQuantityError(quantity: string, stock: number) {
  const isValid =
    /^\d+$/.test(quantity) &&
    Number(quantity) >= 1 &&
    Number(quantity) <= stock;
  return isValid ? undefined : `Nhập số nguyên từ 1 đến ${stock}.`;
}

export function ProductDetailContent({ product }: { product: ProductDetail }) {
  const router = useRouter();
  const [variantId, setVariantId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState('1');
  const cart = useAddToCart();
  const { ensureCustomer } = useCustomerAction();

  const { variants, media } = product;
  const variant =
    variants.find(({ id }) => id === variantId) ??
    variants.find(isVariantBuyable) ??
    variants[0];
  const canBuy = variant !== undefined && isVariantBuyable(variant);
  const quantityError = canBuy
    ? getQuantityError(quantity, variant.availableStock)
    : undefined;
  const hasModel = media.some(({ mediaType }) => mediaType === 'MODEL_3D');

  const handleTryInRoom = () => {
    const hint = 'Đăng nhập để thử sản phẩm trong phòng 3D.';
    if (ensureCustomer(hint, ROUTES.ROOMS)) router.push(ROUTES.ROOMS);
  };

  const actions = cart.isVisible && (
    <>
      <AddToCartButton
        isPending={cart.isPending}
        isAdded={cart.isAdded}
        disabled={!canBuy || Boolean(quantityError)}
        onClick={() => {
          if (!variant) return;
          cart.addToCart(() => ({
            variantId: variant.id,
            quantity: Number(quantity),
          }));
        }}
      />
      <Button
        variant="secondary"
        disabled={!hasModel}
        onClick={handleTryInRoom}
      >
        <Box aria-hidden strokeWidth={1.5} />
        Thử trong phòng
      </Button>
    </>
  );

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:gap-12">
        <ProductGallery
          productName={product.name}
          media={media}
          selectedVariantId={variant?.id}
        />
        <ProductInfo
          product={product}
          variant={variant}
          onSelectVariant={(id) => {
            setVariantId(id);
            cart.reset();
          }}
          quantity={quantity}
          quantityError={quantityError}
          onQuantityChange={(value) => {
            setQuantity(value);
            cart.reset();
          }}
          actions={actions}
        />
      </div>
      {product.description && (
        <section className="flex flex-col gap-2 border-t border-line pt-6">
          <h2 className="text-title text-ink-strong">Mô tả sản phẩm</h2>
          <p className="max-w-prose break-words whitespace-pre-line">
            {product.description}
          </p>
        </section>
      )}
      <ProductReviewsSection productId={product.id} shopId={product.shop.id} />
      {actions && <ProductActionBar>{actions}</ProductActionBar>}
    </>
  );
}
