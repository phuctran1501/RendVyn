import { Scale } from 'lucide-react';
import { ICON_BUTTON_CLASS } from '@/components/layout/styles';
import { cn } from '@/lib/utils';

interface CompareToggleProps {
  productName: string;
  isSelected: boolean;
  /** Đã chọn đủ số lượng tối đa. */
  isFull: boolean;
  onToggle: () => void;
}

export function CompareToggle({
  productName,
  isSelected,
  isFull,
  onToggle,
}: CompareToggleProps) {
  return (
    <button
      type="button"
      aria-label={`So sánh ${productName}`}
      aria-pressed={isSelected}
      disabled={isFull && !isSelected}
      onClick={onToggle}
      className={cn(
        ICON_BUTTON_CLASS,
        'disabled:cursor-not-allowed disabled:text-line-strong disabled:hover:bg-transparent',
        isSelected && 'bg-primary-100 text-primary hover:bg-primary-200',
      )}
    >
      <Scale aria-hidden strokeWidth={1.5} className="size-5" />
    </button>
  );
}
