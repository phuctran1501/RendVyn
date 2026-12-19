import { SearchX } from 'lucide-react';
import Link from 'next/link';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col justify-center">
      <EmptyState
        icon={SearchX}
        title="Không tìm thấy trang"
        description="Đường dẫn không đúng hoặc trang đã bị gỡ."
        action={
          <Button asChild>
            <Link href={ROUTES.HOME}>Về trang chủ</Link>
          </Button>
        }
      />
    </main>
  );
}
