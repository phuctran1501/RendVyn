'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { io } from 'socket.io-client';
import { QUERY_KEYS } from '@/constants/query-keys';
import type { RoomSpaceStatus } from '@/constants/statuses';
import { useAuth } from '@/context/AuthContext';
import { authSession } from '@/lib/auth-session';

const SOCKET_EVENT = {
  NOTIFICATION_NEW: 'notification:new',
  ROOM_PROGRESS: 'room:reconstruction-progress',
} as const;

const RECOVER_INTERVAL_MS = 30_000;

export interface RoomProgressEvent {
  roomSpaceId: string;
  status: Extract<
    RoomSpaceStatus,
    'PROCESSING' | 'NEEDS_MORE_INPUT' | 'PENDING_CONFIRMATION' | 'FAILED'
  >;
  progressPercent?: number;
  message?: string;
}

type RoomProgressListener = (event: RoomProgressEvent) => void;

interface SocketContextValue {
  onRoomProgress: (listener: RoomProgressListener) => () => void;
}

const SocketContext = createContext<SocketContextValue | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { user, refreshUser } = useAuth();
  const userId = user?.id;
  const roomListeners = useRef(new Set<RoomProgressListener>());

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SOCKET_URL;
    if (!userId || !url) return;

    const listeners = roomListeners.current;
    const refreshNotifications = () =>
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.NOTIFICATIONS });

    const socket = io(url, {
      transports: ['polling', 'websocket'],
      // Đọc lại ở mỗi lần kết nối nên luôn là token mới nhất sau khi refresh (ADR-0010).
      auth: (send) => send({ token: authSession.getState().accessToken }),
    });

    let isDisposed = false;
    const connect = () => {
      if (!isDisposed && !socket.active) socket.connect();
    };

    // Server từ chối hoặc chủ động ngắt thì Socket.IO không tự nối lại. Gọi API trước để biết lý do:
    // token cũ sẽ được refresh, tài khoản bị khóa sẽ kết thúc phiên. Giãn cách để không gọi dồn dập.
    let recoverTimer: ReturnType<typeof setTimeout> | undefined;
    let nextRecoverAt = 0;
    const scheduleRecover = () => {
      clearTimeout(recoverTimer);
      if (isDisposed) return;
      recoverTimer = setTimeout(
        async () => {
          nextRecoverAt = Date.now() + RECOVER_INTERVAL_MS;
          try {
            await refreshUser();
            connect();
          } catch {
            scheduleRecover();
          }
        },
        Math.max(0, nextRecoverAt - Date.now()),
      );
    };

    let lastToken = authSession.getState().accessToken;
    const unsubscribe = authSession.subscribe(() => {
      const { accessToken } = authSession.getState();
      if (!accessToken || accessToken === lastToken) return;
      lastToken = accessToken;
      connect();
    });

    socket.on('connect_error', () => {
      if (!socket.active) scheduleRecover();
    });
    socket.on('disconnect', (reason) => {
      if (reason === 'io server disconnect') scheduleRecover();
    });
    // Bù các thông báo bị lỡ trong lúc mất kết nối.
    socket.io.on('reconnect', refreshNotifications);
    socket.on(SOCKET_EVENT.NOTIFICATION_NEW, refreshNotifications);
    socket.on(SOCKET_EVENT.ROOM_PROGRESS, (event: RoomProgressEvent) => {
      listeners.forEach((listener) => listener(event));
    });

    return () => {
      isDisposed = true;
      clearTimeout(recoverTimer);
      unsubscribe();
      socket.io.off('reconnect', refreshNotifications);
      socket.off();
      socket.disconnect();
    };
  }, [userId, queryClient, refreshUser]);

  const value = useMemo<SocketContextValue>(
    () => ({
      onRoomProgress: (listener) => {
        roomListeners.current.add(listener);
        return () => {
          roomListeners.current.delete(listener);
        };
      },
    }),
    [],
  );

  return <SocketContext value={value}>{children}</SocketContext>;
}

/** Nhận tiến trình dựng phòng 3D. Không tạo thông báo chuông (BR-NOTIF-02). */
export function useRoomProgress(listener: RoomProgressListener) {
  const context = useContext(SocketContext);
  if (!context)
    throw new Error('useRoomProgress phải nằm trong SocketProvider');
  const { onRoomProgress } = context;
  const handleProgress = useEffectEvent(listener);

  useEffect(
    () => onRoomProgress((event) => handleProgress(event)),
    [onRoomProgress],
  );
}
