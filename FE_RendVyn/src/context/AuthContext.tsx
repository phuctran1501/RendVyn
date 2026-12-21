'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { authApi, type LoginPayload } from '@/api/authApi';
import { refreshAccessToken } from '@/api/axiosClient';
import type { CurrentUser } from '@/api/types';
import type { UserRole } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import { useToast } from '@/context/ToastContext';
import {
  authSession,
  SESSION_FLAG_KEY,
  type AuthState,
} from '@/lib/auth-session';

interface AuthContextValue extends Pick<
  AuthState,
  'status' | 'user' | 'error' | 'endReason'
> {
  isLoading: boolean;
  isAuthenticated: boolean;
  /** Tài khoản có thể giữ đồng thời CUSTOMER và SELLER (BR-AUTH-01). */
  hasRole: (role: UserRole) => boolean;
  login: (payload: LoginPayload) => Promise<CurrentUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  /** Thử khôi phục phiên lại sau khi gặp lỗi mạng. */
  retryRestore: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function restoreSession() {
  if (!authSession.hasFlag()) {
    authSession.setGuest();
    return;
  }
  authSession.setRestoring();
  const versionBefore = authSession.getVersion();
  try {
    await refreshAccessToken();
    const { data: user } = await authApi.getMe();
    const { accessToken } = authSession.getState();
    if (accessToken && authSession.getVersion() === versionBefore) {
      authSession.start(user, accessToken);
    }
  } catch (error) {
    // Hết phiên hoặc bị khóa thì axiosClient đã kết thúc phiên. Còn lại là lỗi mạng hoặc máy chủ.
    if (authSession.getState().status === 'loading') {
      authSession.setRestoreError(error);
    }
  }
}

async function refreshUser() {
  const versionBefore = authSession.getVersion();
  const { data: user } = await authApi.getMe();
  if (
    authSession.getVersion() === versionBefore &&
    authSession.getState().status === 'authenticated'
  ) {
    authSession.setUser(user);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { showError } = useToast();
  const { status, user, error, endReason } = useSyncExternalStore(
    authSession.subscribe,
    authSession.getState,
    authSession.getServerState,
  );

  useEffect(
    () =>
      authSession.onEnd(({ reason, message }) => {
        // Không để dữ liệu của người vừa đăng xuất lộ sang người đăng nhập sau.
        queryClient.clear();
        if (reason === 'locked') {
          if (message) showError(message);
          router.replace(ROUTES.LOGIN);
        }
      }),
    [queryClient, router, showError],
  );

  useEffect(() => {
    void restoreSession();

    // Cookie dùng chung mọi tab: tab khác đăng xuất thì tab này cũng phải kết thúc phiên.
    const handleStorage = (event: StorageEvent) => {
      if (event.key === SESSION_FLAG_KEY && event.newValue === null) {
        authSession.end('logout');
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const { data } = await authApi.login(payload);
      queryClient.clear();
      authSession.start(data.user, data.accessToken);
      return data.user;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (logoutError) {
      // Phiên đã kết thúc (401, bị khóa) coi như xong. Lỗi mạng thì cookie vẫn còn, phải báo để thử lại.
      if (authSession.getState().status !== 'guest') throw logoutError;
      router.replace(ROUTES.LOGIN);
      return;
    }
    authSession.end('logout');
    router.replace(ROUTES.LOGIN);
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      error,
      endReason,
      isLoading: status === 'loading',
      isAuthenticated: status === 'authenticated',
      hasRole: (role) => user?.roles.includes(role) ?? false,
      login,
      logout,
      refreshUser,
      retryRestore: restoreSession,
    }),
    [status, user, error, endReason, login, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

const HYDRATING_AUTH = {
  status: 'loading',
  user: null,
  error: null,
  endReason: null,
  isLoading: true,
  isAuthenticated: false,
  hasRole: () => false,
} satisfies Partial<AuthContextValue>;

const subscribeNothing = () => () => {};

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  // Khối trong Suspense có thể hydrate sau khi phiên đã khôi phục xong. Lần render đó phải
  // giống HTML từ server (đang tải), nếu không React báo lỗi hydration.
  const isHydrated = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
  if (!context) throw new Error('useAuth phải nằm trong AuthProvider');
  return isHydrated ? context : { ...context, ...HYDRATING_AUTH };
}
