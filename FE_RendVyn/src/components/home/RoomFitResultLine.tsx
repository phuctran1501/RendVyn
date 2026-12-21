import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { roomFitMessage, type RoomFitResult } from '@/constants/home-room-fit';
import { cn } from '@/lib/utils';

const TONE = {
  fit: { icon: CheckCircle2, class: 'bg-success/10 text-success-strong' },
  tight: { icon: AlertTriangle, class: 'bg-warning/10 text-warning-strong' },
  short: { icon: XCircle, class: 'bg-danger/10 text-danger-strong' },
} as const;

/** Dòng kết quả; vùng aria-live luôn có mặt để đọc khi nội dung đổi. */
export function RoomFitResultLine({
  result,
}: {
  result: RoomFitResult | null;
}) {
  const tone = result ? TONE[result.kind] : null;
  return (
    <div aria-live="polite" className="min-h-11">
      {result && tone && (
        <p
          className={cn(
            'flex items-start gap-2 rounded-control px-4 py-3 text-body font-semibold',
            tone.class,
          )}
        >
          <tone.icon
            aria-hidden
            strokeWidth={1.5}
            className="mt-1 size-4 shrink-0"
          />
          {roomFitMessage(result)}
        </p>
      )}
    </div>
  );
}
