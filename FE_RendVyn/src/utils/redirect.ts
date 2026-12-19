import type { CurrentUser } from '@/api/types';
import { USER_ROLE } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';

const REDIRECT_PARAM = 'redirect';

export function buildLoginUrl(returnTo: string) {
  return `${ROUTES.LOGIN}?${new URLSearchParams({ [REDIRECT_PARAM]: returnTo })}`;
}

/** Nơi đến sau khi đăng nhập. Chỉ nhận đường dẫn nội bộ để link lạ không dẫn người dùng sang web khác. */
export function getPostLoginPath(user: CurrentUser) {
  const fallback = user.roles.includes(USER_ROLE.ADMIN)
    ? ROUTES.ADMIN
    : ROUTES.HOME;
  const { search, origin } = window.location;
  const target = new URLSearchParams(search).get(REDIRECT_PARAM);
  if (!target?.startsWith('/') || !URL.canParse(target, origin)) {
    return fallback;
  }

  const url = new URL(target, origin);
  return url.origin === origin
    ? `${url.pathname}${url.search}${url.hash}`
    : fallback;
}
