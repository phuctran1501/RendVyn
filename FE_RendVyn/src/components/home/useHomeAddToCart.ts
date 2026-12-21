'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { catalogApi, type ProductSummary } from '@/api/catalogApi';
import { HOME_ADD_HINTS, HOME_CART_FLY } from '@/constants/home-product';
import { QUERY_KEYS } from '@/constants/query-keys';
import { ROUTES } from '@/constants/routes';
import { useToast } from '@/context/ToastContext';
import { useAddToCart } from '@/hooks/useAddToCart';
import { useCustomerAction } from '@/hooks/useCustomerAction';
import { getErrorMessage } from '@/lib/api-error';
import { isVariantBuyable } from '@/utils/product';
import { flyToCart } from './flyToCart';

/**
 * Thêm giỏ từ thẻ trang chủ. Danh sách không có variantId nên tra chi tiết theo slug:
 * đúng một biến thể mua được thì thêm luôn, nhiều biến thể thì dẫn sang trang chi tiết.
 */
export function useHomeAddToCart(
  product: ProductSummary,
  getImage: () => HTMLImageElement | null,
  reduced: boolean,
) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { showInfo, showError } = useToast();
  const { ensureCustomer } = useCustomerAction();
  const cart = useAddToCart();
  const [isResolving, setIsResolving] = useState(false);
  const { isAdded, reset } = cart;

  // Chỉ bay và đổi nhãn khi API đã thêm thành công.
  useEffect(() => {
    if (!isAdded) return;
    if (!reduced) flyToCart(getImage());
    const timer = window.setTimeout(reset, HOME_CART_FLY.addedLabelMs);
    return () => window.clearTimeout(timer);
  }, [isAdded, reduced, reset, getImage]);

  const add = async () => {
    if (!ensureCustomer(HOME_ADD_HINTS.login)) return;
    setIsResolving(true);
    try {
      const { data } = await queryClient.fetchQuery({
        queryKey: QUERY_KEYS.PRODUCT_DETAIL(product.slug),
        queryFn: () => catalogApi.getProductBySlug(product.slug),
      });
      const buyable = data.variants.filter(isVariantBuyable);
      if (buyable.length === 0) {
        showError(HOME_ADD_HINTS.soldOut);
      } else if (buyable.length > 1) {
        showInfo(HOME_ADD_HINTS.chooseVariant);
        router.push(ROUTES.PRODUCT_DETAIL(product.slug));
      } else {
        cart.addToCart(() => ({ variantId: buyable[0].id, quantity: 1 }));
      }
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setIsResolving(false);
    }
  };

  return {
    add,
    isVisible: cart.isVisible,
    isPending: isResolving || cart.isPending,
    isAdded,
  };
}
