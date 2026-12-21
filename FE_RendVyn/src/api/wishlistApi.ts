import { axiosClient } from '@/api/axiosClient';
import type { ApiResponse, Pagination } from '@/api/types';

interface WishlistItem {
  id: string;
  productId: string;
  createdAt: string;
}

export const wishlistApi = {
  getList: (params: { page?: number; limit?: number }) =>
    axiosClient.get<
      never,
      ApiResponse<{ items: WishlistItem[]; pagination: Pagination }>
    >('/users/me/wishlist', { params }),

  add: (productId: string) =>
    axiosClient.post<never, ApiResponse<{ id: string; productId: string }>>(
      '/users/me/wishlist',
      { productId },
    ),

  remove: (productId: string) =>
    axiosClient.delete<never, ApiResponse<null>>(
      `/users/me/wishlist/${productId}`,
    ),
};
