'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { wishlistApi } from '@/api/wishlistApi';
import { QUERY_KEYS } from '@/constants/query-keys';
import { useToast } from '@/context/ToastContext';
import { useCustomerAction } from '@/hooks/useCustomerAction';
import { getErrorMessage, getErrorStatus } from '@/lib/api-error';

// Mức tối đa của API. Sản phẩm yêu thích cũ hơn 100 món gần nhất sẽ chưa hiện là đã lưu.
const WISHLIST_LIMIT = 100;

export function useWishlistToggle(productId: string) {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();
  const { isCustomer, canSeeCustomerActions, ensureCustomer } =
    useCustomerAction();

  const { data: isWishlisted = false, isLoading } = useQuery({
    queryKey: QUERY_KEYS.WISHLIST,
    queryFn: () => wishlistApi.getList({ limit: WISHLIST_LIMIT }),
    select: (response) =>
      response.data.items.some((item) => item.productId === productId),
    enabled: isCustomer,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const { message } = isWishlisted
        ? await wishlistApi.remove(productId)
        : await wishlistApi.add(productId);
      return message;
    },
    onSuccess: (message) => {
      showSuccess(message);
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WISHLIST });
    },
    onError: (error) => {
      showError(getErrorMessage(error));
      // Danh sách trên máy đã cũ: món này vừa được thêm hoặc bỏ ở nơi khác.
      const status = getErrorStatus(error);
      if (status === 409 || status === 404) {
        void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WISHLIST });
      }
    },
  });

  return {
    isWishlisted,
    isPending: mutation.isPending,
    isDisabled: mutation.isPending || isLoading,
    isVisible: canSeeCustomerActions,
    toggle: () => {
      if (ensureCustomer('Đăng nhập để lưu sản phẩm yêu thích.')) {
        mutation.mutate();
      }
    },
  };
}
