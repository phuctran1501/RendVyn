import type { Request, Response } from 'express';
import { AUTH_COOKIE } from '../domain/auth.constants';

function buildBaseCookieOptions(isProduction: boolean) {
  return {
    httpOnly: true,
    sameSite: AUTH_COOKIE.SAME_SITE,
    path: AUTH_COOKIE.PATH,
    secure: isProduction,
  } as const;
}

/**
 * Gắn Refresh Token vào cookie HttpOnly theo ADR-0014 (không đặt Domain).
 */
export function setRefreshCookie(
  res: Response,
  rawRefreshToken: string,
  maxAgeMs: number,
  isProduction: boolean,
): void {
  res.cookie(AUTH_COOKIE.NAME, rawRefreshToken, {
    ...buildBaseCookieOptions(isProduction),
    maxAge: maxAgeMs,
  });
}

/**
 * Xóa cookie Refresh Token bằng cùng tên, cùng Path và `maxAge: 0`.
 */
export function clearRefreshCookie(res: Response, isProduction: boolean): void {
  res.cookie(AUTH_COOKIE.NAME, '', {
    ...buildBaseCookieOptions(isProduction),
    maxAge: 0,
  });
}

/**
 * Đọc Refresh Token thô từ cookie do `cookie-parser` phân tích.
 */
export function readRefreshCookie(req: Request): string | undefined {
  const cookies = req.cookies as Record<string, unknown> | undefined;
  const value = cookies?.[AUTH_COOKIE.NAME];
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}
