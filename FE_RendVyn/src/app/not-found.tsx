import { Home } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BackButton } from '@/components/common/BackButton';
import { ErrorPageCard } from '@/components/common/ErrorPageCard';
import { Button } from '@/components/ui/button';
import { AUTH_MESSAGES } from '@/constants/auth';
import { ROUTES } from '@/constants/routes';

export const metadata: Metadata = { title: AUTH_MESSAGES.NOT_FOUND_TITLE };

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col">
      <ErrorPageCard
        icon="search-x"
        code="404"
        title={AUTH_MESSAGES.NOT_FOUND_TITLE}
        description={AUTH_MESSAGES.NOT_FOUND_DESCRIPTION}
        actions={
          <>
            <Button asChild className="w-full whitespace-nowrap sm:w-auto">
              <Link href={ROUTES.HOME}>
                <Home aria-hidden strokeWidth={1.5} />
                Về trang chủ
              </Link>
            </Button>
            <BackButton fallbackHref={ROUTES.HOME} />
          </>
        }
      />
    </main>
  );
}
