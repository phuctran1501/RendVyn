import { axiosClient } from '@/api/axiosClient';
import type { ApiResponse } from '@/api/types';

export interface AddCartItemPayload {
  variantId: string;
  quantity: number;
}

export const cartApi = {
  addItem: (payload: AddCartItemPayload) =>
    axiosClient.post<never, ApiResponse<unknown>>('/cart/items', payload),
};
