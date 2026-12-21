'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Flag, MessageSquareReply } from 'lucide-react';
import { useState } from 'react';
import { reviewsApi, type Review } from '@/api/reviewsApi';
import { ReviewTextDialog } from '@/components/catalog/ReviewTextDialog';
import { MediaImage } from '@/components/common/MediaImage';
import { Button } from '@/components/ui/button';
import { QUERY_KEYS } from '@/constants/query-keys';
import { useToast } from '@/context/ToastContext';
import { getErrorMessage } from '@/lib/api-error';
import { formatDateTimeVN } from '@/utils/format';
import { formatRating } from '@/utils/product';

type DialogKind = 'reply' | 'report';

interface ReviewItemProps {
  review: Review;
  productId: string;
  canReply: boolean;
  canReport: boolean;
}

export function ReviewItem({
  review,
  productId,
  canReply,
  canReport,
}: ReviewItemProps) {
  const [openDialog, setOpenDialog] = useState<DialogKind | null>(null);
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useToast();

  const mutation = useMutation({
    mutationFn: async ({ kind, text }: { kind: DialogKind; text: string }) => {
      const { message } =
        kind === 'reply'
          ? await reviewsApi.reply(review.id, text)
          : await reviewsApi.report(review.id, text);
      return message;
    },
    onSuccess: (message, { kind }) => {
      const fallback =
        kind === 'reply' ? 'Đã gửi phản hồi' : 'Đã gửi báo cáo đánh giá';
      showSuccess(message || fallback);
      setOpenDialog(null);
      return queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.PRODUCT_REVIEWS(productId),
      });
    },
    onError: (error) => showError(getErrorMessage(error)),
  });

  const dialogProps = (kind: DialogKind) => ({
    open: openDialog === kind,
    onOpenChange: (open: boolean) => setOpenDialog(open ? kind : null),
    isLoading: mutation.isPending,
    onSubmit: (text: string) => mutation.mutate({ kind, text }),
  });

  return (
    <li className="flex flex-col gap-3 border-t border-line py-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="font-semibold break-words">{review.customer.fullName}</p>
        <p className="text-label">{formatRating(review.rating)} sao</p>
        <p className="text-label text-muted">
          {formatDateTimeVN(review.createdAt, 'DD/MM/YYYY')}
        </p>
      </div>
      {review.comment && (
        <p className="break-words whitespace-pre-line">{review.comment}</p>
      )}
      {review.imageUrls.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {review.imageUrls.map((url, index) => (
            <li key={url}>
              <MediaImage
                src={url}
                alt={`Ảnh ${index + 1} trong đánh giá của ${review.customer.fullName}`}
                className="size-20 rounded-control"
              />
            </li>
          ))}
        </ul>
      )}
      {review.sellerReply && (
        <div className="border-l-2 border-accent pl-4">
          <p className="text-label text-accent-strong">Phản hồi của cửa hàng</p>
          <p className="break-words whitespace-pre-line">
            {review.sellerReply}
          </p>
        </div>
      )}
      {(canReply || canReport) && (
        <div className="flex flex-wrap gap-2">
          {canReply && (
            <Button
              variant="secondary"
              className="px-4"
              onClick={() => setOpenDialog('reply')}
            >
              <MessageSquareReply aria-hidden strokeWidth={1.5} />
              {review.sellerReply ? 'Sửa phản hồi' : 'Phản hồi'}
            </Button>
          )}
          {canReport && (
            <Button
              variant="secondary"
              className="px-4"
              onClick={() => setOpenDialog('report')}
            >
              <Flag aria-hidden strokeWidth={1.5} />
              Báo cáo
            </Button>
          )}
        </div>
      )}
      <ReviewTextDialog
        title="Phản hồi đánh giá"
        description="Phản hồi hiển thị công khai dưới đánh giá này."
        label="Nội dung phản hồi"
        submitLabel="Gửi phản hồi"
        defaultText={review.sellerReply ?? ''}
        {...dialogProps('reply')}
      />
      <ReviewTextDialog
        title="Báo cáo đánh giá"
        description="Quản trị viên sẽ xem xét đánh giá bị báo cáo."
        label="Lý do báo cáo"
        submitLabel="Gửi báo cáo"
        {...dialogProps('report')}
      />
    </li>
  );
}
