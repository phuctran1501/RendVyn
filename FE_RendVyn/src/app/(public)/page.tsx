import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import {
  FeaturedCategories,
  FeaturedCategoriesSkeleton,
} from '@/components/home/FeaturedCategories';
import {
  FeaturedProducts,
  FeaturedProductsSkeleton,
} from '@/components/home/FeaturedProducts';
import { HomeHero } from '@/components/home/HomeHero';
import { Reveal } from '@/components/home/Reveal';
import { SpatialIntro } from '@/components/home/SpatialIntro';
import { CONTAINER_CLASS } from '@/components/layout/styles';
import { Button } from '@/components/ui/button';
import { HOME_PRODUCTS_ID } from '@/constants/home';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <section
        aria-labelledby="home-categories"
        className={cn(CONTAINER_CLASS, 'flex flex-col gap-4 py-12')}
      >
        <h2 id="home-categories" className="text-headline text-ink-strong">
          Danh mục nổi bật
        </h2>
        <Suspense fallback={<FeaturedCategoriesSkeleton />}>
          <FeaturedCategories />
        </Suspense>
      </section>
      {/* scroll-mt chừa chỗ cho header dính, trên điện thoại header cao hai hàng. */}
      <section
        id={HOME_PRODUCTS_ID}
        aria-labelledby="home-products"
        className={cn(
          CONTAINER_CLASS,
          'flex scroll-mt-32 flex-col gap-4 pb-12 md:scroll-mt-20',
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
        <SpatialIntro />
      </Reveal>
    </>
  );
}
