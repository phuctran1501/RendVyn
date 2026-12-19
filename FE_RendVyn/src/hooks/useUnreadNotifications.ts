'use client';

import { useQuery } from '@tanstack/react-query';
import { notificationsApi } from '@/api/notificationsApi';
import { QUERY_KEYS } from '@/constants/query-keys';
import { useAuth } from '@/context/AuthContext';

export function useUnreadNotifications() {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: QUERY_KEYS.NOTIFICATIONS_UNREAD,
    queryFn: () => notificationsApi.getList({ limit: 1 }),
    select: (response) => response.data.unreadCount,
    enabled: isAuthenticated,
  });
}
