'use client';

import { Bell } from 'lucide-react';
import Link from 'next/link';
import { CountBadge } from '@/components/layout/CountBadge';
import { ICON_BUTTON_CLASS } from '@/components/layout/styles';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { useUnreadNotifications } from '@/hooks/useUnreadNotifications';

export function NotificationBell() {
  const { isAuthenticated } = useAuth();
  const { data: unreadCount = 0 } = useUnreadNotifications();

  if (!isAuthenticated) return null;

  return (
    <Link
      href={ROUTES.NOTIFICATIONS}
      aria-label={
        unreadCount > 0 ? `Thông báo, ${unreadCount} chưa đọc` : 'Thông báo'
      }
      className={ICON_BUTTON_CLASS}
    >
      <Bell aria-hidden strokeWidth={1.5} className="size-5" />
      <CountBadge
        count={unreadCount}
        max={9}
        className="absolute top-0.5 left-1/2"
      />
    </Link>
  );
}
