'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  catalogApi,
  type CompareProduct,
  type CompareVariant,
} from '@/api/catalogApi';
import { AddToCartButton } from '@/components/catalog/AddToCartButton';
import { QUERY_KEYS } from '@/constants/query-keys';
import { useAddToCart } from '@/hooks/useAddToCart';
import { isSameVariant, isVariantBuyable } from '@/utils/product';

interface CompareAddToCartProps {
  product: CompareProduct;
  variant: CompareVariant | undefined;
}

export function CompareAddToCart({ product, variant }: CompareAddToCartProps) {
  const queryClient = useQueryClient();
  const { isVisible, isPending, isAdded, addToCart } = useAddToCart();

  if (!isVisible) return null;

  // API so sánh không trả id biến thể, phải tra trong API chi tiết trước khi thêm giỏ.
  const findVariantId = async (target: CompareVariant) => {
    const { data } = await queryClient.fetchQuery({
      queryKey: QUERY_KEYS.PRODUCT_DETAIL(product.slug),
      queryFn: () => catalogApi.getProductBySlug(product.slug),
    });
    const match = data.variants.find((item) => isSameVariant(item, target));
    if (!match) throw new Error('Biến thể không còn trong sản phẩm');
    return match.id;
  };

  return (
    <AddToCartButton
      className="px-3 text-label"
      isPending={isPending}
      isAdded={isAdded}
      disabled={!variant || !isVariantBuyable(variant)}
      onClick={() => {
        if (!variant) return;
        addToCart(async () => ({
          variantId: await findVariantId(variant),
          quantity: 1,
        }));
      }}
    />
  );
}
