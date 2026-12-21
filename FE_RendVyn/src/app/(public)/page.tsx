import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import {
  FeaturedProducts,
  FeaturedProductsSkeleton,
} from '@/components/home/FeaturedProducts';
import { HomeChatButton } from '@/components/home/HomeChatButton';
import { HomeBuyingQuestions } from '@/components/home/HomeBuyingQuestions';
import { HomeRoomFitCta } from '@/components/home/HomeRoomFitCta';
import { HomeHero } from '@/components/home/HomeHero';
import { Reveal } from '@/components/home/Reveal';
import { RoomFitDialog } from '@/components/home/RoomFitDialog';
import { CONTAINER_CLASS } from '@/components/layout/styles';
import { Button } from '@/components/ui/button';
import { HOME_PRODUCTS_ID } from '@/constants/home';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

export default function HomePage() {
  return (
    <>
      <HomeHero />
      {/* scroll-mt chừa chỗ cho header nổi. */}
      <section
        id={HOME_PRODUCTS_ID}
        aria-labelledby="home-products"
        className={cn(
          CONTAINER_CLASS,
          'flex scroll-mt-24 flex-col gap-4 pt-16 pb-12 md:pt-24',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="home-products" className="text-headline text-ink-strong">
            Sản phẩm nổi bật
          </h2>
          <Button asChild variant="secondary">
            <Link href={ROUTES.PRODUCTS}>
              Xem tất cả sản phẩm
              <ArrowRight aria-hidden strokeWidth={1.5} />
            </Link>
          </Button>
        </div>
        <Suspense fallback={<FeaturedProductsSkeleton />}>
          <FeaturedProducts />
        </Suspense>
      </section>
      <Reveal>
        <HomeBuyingQuestions />
      </Reveal>
      <Reveal>
        <HomeRoomFitCta />
      </Reveal>
      <RoomFitDialog />
      <HomeChatButton />
    </>
  );
}
