'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { reviewsApi } from '@/api/reviewsApi';
import { shopsApi } from '@/api/shopsApi';
import { ReviewItem } from '@/components/catalog/ReviewItem';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Pagination } from '@/components/common/Pagination';
import { QUERY_KEYS } from '@/constants/query-keys';
import { USER_ROLE } from '@/constants/roles';
import { useAuth } from '@/context/AuthContext';
import { formatRating } from '@/utils/product';

const REVIEWS_PER_PAGE = 10;

interface ProductReviewsSectionProps {
  productId: string;
  shopId: string;
}

export function ProductReviewsSection({
  productId,
  shopId,
}: ProductReviewsSectionProps) {
  const [page, setPage] = useState(1);
  const { hasRole } = useAuth();
  const isSeller = hasRole(USER_ROLE.SELLER);

  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: [...QUERY_KEYS.PRODUCT_REVIEWS(productId), page],
    queryFn: () =>
      reviewsApi.getProductReviews(productId, {
        page,
        limit: REVIEWS_PER_PAGE,
      }),
    select: (response) => response.data,
    placeholderData: keepPreviousData,
  });
  // Chỉ chủ shop của sản phẩm này mới thấy nút phản hồi, quyền thật do BE chặn.
  const { data: isShopOwner = false } = useQuery({
    queryKey: QUERY_KEYS.MY_SHOP,
    queryFn: shopsApi.getMine,
    select: (response) => response.data?.id === shopId,
    enabled: isSeller,
  });

  const renderReviews = () => {
    if (isPending) return <LoadingSkeleton count={3} />;
    if (error) {
      return (
        <ErrorState error={error} onRetry={refetch} isRetrying={isFetching} />
      );
    }
    if (data.items.length === 0) {
      return <p className="text-muted">Sản phẩm này chưa có đánh giá nào.</p>;
    }
    return (
      <>
        <p className="text-muted">
          {formatRating(data.summary.averageRating)} từ{' '}
          {data.summary.totalReviews} đánh giá
        </p>
        <ul>
          {data.items.map((review) => (
            <ReviewItem
              key={review.id}
              review={review}
              productId={productId}
              canReply={isShopOwner}
              canReport={isSeller || hasRole(USER_ROLE.CUSTOMER)}
            />
          ))}
        </ul>
        <Pagination
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          isLoading={isFetching}
          onPageChange={setPage}
        />
      </>
    );
  };

  return (
    <section
      aria-labelledby="product-reviews"
      className="flex flex-col gap-4 border-t border-line pt-6 pb-8"
    >
      <h2 id="product-reviews" className="text-title text-ink-strong">
        Đánh giá sản phẩm
      </h2>
      {renderReviews()}
    </section>
  );
}
