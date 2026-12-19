import { axiosClient } from '@/api/axiosClient';
import type { ApiResponse, Pagination } from '@/api/types';
import type { NotificationType } from '@/constants/enums';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  content: string;
  referenceType: string | null;
  referenceId: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationListParams {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}

interface NotificationList {
  unreadCount: number;
  items: AppNotification[];
  pagination: Pagination;
}

export const notificationsApi = {
  getList: (params?: NotificationListParams) =>
    axiosClient.get<never, ApiResponse<NotificationList>>('/notifications', {
      params,
    }),

  markRead: (id: string) =>
    axiosClient.patch<never, ApiResponse<AppNotification>>(
      `/notifications/${id}/read`,
    ),

  markAllRead: () =>
    axiosClient.patch<never, ApiResponse<{ updatedCount: number }>>(
      '/notifications/read-all',
    ),
};
