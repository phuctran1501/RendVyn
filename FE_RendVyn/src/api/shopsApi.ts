import { axiosClient } from '@/api/axiosClient';
import type { ApiResponse } from '@/api/types';

export const shopsApi = {
  getMine: () =>
    axiosClient.get<never, ApiResponse<{ id: string } | null>>('/shops/me'),
};
