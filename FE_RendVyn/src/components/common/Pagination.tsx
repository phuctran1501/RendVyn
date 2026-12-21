import { Button } from '@/components/ui/button';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  isLoading = false,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Phân trang"
      className="flex items-center justify-center gap-4"
    >
      <Button
        variant="secondary"
        disabled={isLoading || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Trước
      </Button>
      <p aria-live="polite" className="text-label text-muted">
        Trang {page}/{totalPages}
      </p>
      <Button
        variant="secondary"
        disabled={isLoading || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Sau
      </Button>
    </nav>
  );
}
