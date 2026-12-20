'use client';

import Link from 'next/link';
import { CONTAINER_CLASS } from '@/components/layout/styles';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export function SpatialIntro() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="border-y border-line bg-white py-12">
      <div
        className={cn(
          CONTAINER_CLASS,
          'flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between md:gap-12',
        )}
      >
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 className="text-headline text-ink-strong">
            Đặt thử vào phòng trước khi trả tiền
          </h2>
          <p className="text-muted">
            Nhập kích thước phòng, kéo sản phẩm vào và xem có vừa lối đi không.
            Không cần dùng 3D vẫn tìm, so sánh và mua hàng đầy đủ.
          </p>
        </div>
        <Button asChild variant="secondary" className="shrink-0">
          <Link href={isAuthenticated ? ROUTES.ROOMS : ROUTES.SAMPLE_ROOMS}>
            {isAuthenticated ? 'Mở phòng 3D của tôi' : 'Xem không gian mẫu'}
          </Link>
        </Button>
      </div>
    </section>
  );
}
