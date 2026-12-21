import { axiosClient } from '@/api/axiosClient';
import type { ApiResponse, Pagination } from '@/api/types';

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  imageUrls: string[];
  customer: { id: string; fullName: string; avatarUrl: string | null };
  sellerReply: string | null;
  sellerRepliedAt: string | null;
  createdAt: string;
}

interface ReviewList {
  summary: { averageRating: number; totalReviews: number };
  items: Review[];
  pagination: Pagination;
}

export const reviewsApi = {
  getProductReviews: (
    productId: string,
    params: { page: number; limit: number },
  ) =>
    axiosClient.get<never, ApiResponse<ReviewList>>(
      `/products/${productId}/reviews`,
      { params },
    ),

  reply: (reviewId: string, reply: string) =>
    axiosClient.post<never, ApiResponse<Review>>(`/reviews/${reviewId}/reply`, {
      reply,
    }),

  report: (reviewId: string, reason: string) =>
    axiosClient.post<never, ApiResponse<{ reportId: string }>>(
      `/reviews/${reviewId}/report`,
      { reason },
    ),
};
