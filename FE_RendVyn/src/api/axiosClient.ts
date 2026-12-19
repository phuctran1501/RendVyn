import axios, { isAxiosError } from 'axios';
import type { ApiResponse } from '@/api/types';
import {
  ERROR_CODE,
  getErrorCode,
  getErrorMessage,
  getErrorStatus,
} from '@/lib/api-error';
import { authSession } from '@/lib/auth-session';

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Access token đã gắn vào request, để biết 401 là của token cũ hay token hiện tại. */
    sentToken?: string;
    isReplay?: boolean;
  }
}

const REFRESH_LOCK = 'rendvyn-auth-refresh';
const baseURL = process.env.NEXT_PUBLIC_API_URL ?? '/api';

/** Trả thẳng body `{ success, message, data }`, khai báo kiểu: `axiosClient.get<never, ApiResponse<T>>()`. */
export const axiosClient = axios.create({ baseURL, withCredentials: true });

// Không qua interceptor để 401 của chính request refresh không gọi refresh lần nữa.
const refreshClient = axios.create({ baseURL, withCredentials: true });

async function requestAccessToken() {
  const tokenBefore = authSession.getState().accessToken;
  const versionBefore = authSession.getVersion();
  try {
    const response =
      await refreshClient.post<ApiResponse<{ accessToken: string }>>(
        '/auth/refresh',
      );
    // Phiên đã đổi hoặc kết thúc (vd: tab khác đăng xuất) trong lúc chờ: bỏ kết quả này.
    if (
      authSession.getVersion() !== versionBefore ||
      authSession.getState().accessToken !== tokenBefore
    ) {
      throw new Error('Phiên đăng nhập đã thay đổi');
    }
    const { accessToken } = response.data.data;
    authSession.setAccessToken(accessToken);
    return accessToken;
  } catch (error) {
    const status = getErrorStatus(error);
    if (getErrorCode(error) === ERROR_CODE.ACCOUNT_LOCKED) {
      authSession.end('locked', getErrorMessage(error));
    } else if (status === 401 || status === 403) {
      authSession.end('expired');
    }
    throw error;
  }
}

/** Web Locks xếp hàng giữa các tab, tránh hai tab gửi cùng một refresh token đã xoay vòng. */
async function requestAccessTokenInTurn(): Promise<string> {
  if (!navigator.locks) return requestAccessToken();
  return navigator.locks.request(REFRESH_LOCK, requestAccessToken);
}

let pendingRefresh: Promise<string> | null = null;

/** Mọi request gặp 401 cùng lúc chờ chung một lần refresh. */
export function refreshAccessToken() {
  pendingRefresh ??= requestAccessTokenInTurn().finally(() => {
    pendingRefresh = null;
  });
  return pendingRefresh;
}

axiosClient.interceptors.request.use((config) => {
  const { accessToken } = authSession.getState();
  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
    config.sentToken = accessToken;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response.data,
  async (error: unknown) => {
    const config = isAxiosError(error) ? error.config : undefined;
    // Request không kèm token, ví dụ đăng nhập sai: trang tự hiển thị lỗi.
    if (!config?.sentToken) throw error;

    if (getErrorCode(error) === ERROR_CODE.ACCOUNT_LOCKED) {
      authSession.end('locked', getErrorMessage(error));
      throw error;
    }

    if (getErrorStatus(error) !== 401 || config.isReplay) throw error;

    const { accessToken } = authSession.getState();
    if (!accessToken) throw error;
    if (accessToken === config.sentToken) await refreshAccessToken();

    return axiosClient.request({ ...config, isReplay: true });
  },
);
