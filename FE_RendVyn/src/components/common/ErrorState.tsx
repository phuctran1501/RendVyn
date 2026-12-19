import { CircleAlert } from 'lucide-react';
import { StateMessage } from '@/components/common/StateMessage';
import { Button } from '@/components/ui/button';
import { getErrorMessage } from '@/lib/api-error';

interface ErrorStateProps {
  /** Lỗi từ API, hiển thị nguyên văn message của BE. */
  error: unknown;
  onRetry?: () => void;
  isRetrying?: boolean;
}

export function ErrorState({ error, onRetry, isRetrying }: ErrorStateProps) {
  return (
    <StateMessage
      role="alert"
      icon={CircleAlert}
      iconClassName="text-danger"
      title="Không tải được dữ liệu"
      description={getErrorMessage(error)}
      action={
        onRetry && (
          <Button
            variant="secondary"
            isLoading={isRetrying}
            onClick={() => onRetry()}
          >
            Thử lại
          </Button>
        )
      }
    />
  );
}
