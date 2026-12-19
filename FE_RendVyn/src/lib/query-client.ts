import { QueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

const STALE_TIME_MS = 60_000;
const MAX_RETRIES = 2;

// Lỗi 4xx (401, 403, 404...) gọi lại vẫn lỗi, chỉ thử lại lỗi mạng và 5xx.
function shouldRetry(failureCount: number, error: Error) {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status && status >= 400 && status < 500) return false;
  return failureCount < MAX_RETRIES;
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: STALE_TIME_MS, retry: shouldRetry },
      mutations: { retry: false },
    },
  });
}
