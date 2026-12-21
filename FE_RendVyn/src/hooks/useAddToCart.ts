'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { cartApi, type AddCartItemPayload } from '@/api/cartApi';
import { QUERY_KEYS } from '@/constants/query-keys';
import { useToast } from '@/context/ToastContext';
import { useCustomerAction } from '@/hooks/useCustomerAction';
import { getErrorMessage, getErrorStatus } from '@/lib/api-error';

type GetPayload = () => AddCartItemPayload | Promise<AddCartItemPayload>;

export function useAddToCart() {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();
  const { canSeeCustomerActions, ensureCustomer } = useCustomerAction();

  const mutation = useMutation({
    mutationFn: async (getPayload: GetPayload) =>
      cartApi.addItem(await getPayload()),
    onSuccess: ({ message }) => {
      showSuccess(message || 'Đã thêm vào giỏ hàng');
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CART });
    },
    onError: (error) => {
      showError(getErrorMessage(error));
      // Hết hàng hoặc ngừng bán: tải lại để hiện đúng số lượng còn lại.
      const status = getErrorStatus(error);
      if (status === 409 || status === 404) {
        void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCTS });
      }
    },
  });

  return {
    isPending: mutation.isPending,
    isAdded: mutation.isSuccess,
    isVisible: canSeeCustomerActions,
    /** Gọi khi đổi biến thể hoặc số lượng để nút trở lại nhãn ban đầu. */
    reset: mutation.reset,
    /** Nhận hàm để nơi chưa có sẵn variantId, ví dụ trang so sánh, tra cứu trước khi gửi. */
    addToCart: (getPayload: GetPayload) => {
      if (ensureCustomer('Đăng nhập để thêm sản phẩm vào giỏ hàng.')) {
        mutation.mutate(getPayload);
      }
    },
  };
}
