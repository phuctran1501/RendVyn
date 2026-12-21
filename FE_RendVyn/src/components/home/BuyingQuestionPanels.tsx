import { CircleCheck, Info, Truck } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { ROOM_IMAGES } from '@/constants/home-images';
import { HERO_SHOPS } from '@/constants/home-plan';
import {
  BUYING_COLORS_TEXT,
  BUYING_FIT_LINES,
} from '@/constants/home-questions';
import { cn } from '@/lib/utils';
import { formatVnd } from '@/utils/format';

const SIZES = '(min-width: 1024px) 55vw, 100vw';

/** Khung thẻ nội dung: ảnh trên cùng, khối chữ dưới. */
export function PanelFrame({
  media,
  children,
}: {
  media: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-card bg-surface">
      {media}
      <div className="flex flex-col gap-4 p-6 lg:p-8">{children}</div>
    </div>
  );
}

export function RoomCrop({ position, alt }: { position: string; alt: string }) {
  return (
    <div className="relative aspect-[2/1]">
      <Image
        src={ROOM_IMAGES.furnished['suong-som']}
        alt={alt}
        fill
        sizes={SIZES}
        className={cn('object-cover', position)}
      />
    </div>
  );
}

export function FitPanel() {
  return (
    <PanelFrame
      media={<RoomCrop position="object-center" alt="Phòng khách đủ đồ" />}
    >
      <ul className="flex flex-col gap-3">
        {BUYING_FIT_LINES.map((line) => {
          const Icon = line.tone === 'ok' ? CircleCheck : Info;
          return (
            <li key={line.text} className="flex items-center gap-3 text-body">
              <Icon
                aria-hidden
                strokeWidth={1.5}
                className={cn(
                  'size-5 shrink-0',
                  line.tone === 'ok' ? 'text-success-strong' : 'text-muted',
                )}
              />
              <span
                className={
                  line.tone === 'ok' ? 'text-ink-strong' : 'text-muted'
                }
              >
                {line.text}
              </span>
            </li>
          );
        })}
      </ul>
    </PanelFrame>
  );
}

/** Cùng một cảnh phóng vào sofa, chia ba dải dọc, mỗi dải một bảng màu. */
const STRIPS = [
  { id: 'suong-som', clip: '[clip-path:inset(0_66.667%_0_0)]' },
  { id: 'dat-nung', clip: '[clip-path:inset(0_33.333%_0_33.333%)]' },
  { id: 'reu-khoi', clip: '[clip-path:inset(0_0_0_66.667%)]' },
] as const;

const COLORS_ALT =
  'Cùng chiếc sofa ở ba bảng màu Sương sớm, Đất nung, Rêu khói';

export function ColorsPanel() {
  const media = (
    <div className="relative aspect-[2/1] overflow-hidden bg-white">
      {STRIPS.map((strip, index) => (
        <div key={strip.id} className={cn('absolute inset-0', strip.clip)}>
          <Image
            src={ROOM_IMAGES.furnished[strip.id]}
            alt={index === 0 ? COLORS_ALT : ''}
            aria-hidden={index === 0 ? undefined : true}
            fill
            sizes={SIZES}
            className="origin-[50%_62%] scale-[1.6] object-cover"
          />
        </div>
      ))}
      {['left-1/3', 'left-2/3'].map((position) => (
        <span
          key={position}
          aria-hidden
          className={cn(
            'absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white/90',
            position,
          )}
        />
      ))}
    </div>
  );
  return (
    <PanelFrame media={media}>
      <p className="text-body text-ink">{BUYING_COLORS_TEXT}</p>
    </PanelFrame>
  );
}

export function DeliveryPanel() {
  return (
    <PanelFrame
      media={<RoomCrop position="object-[70%_50%]" alt="Phòng khách đủ đồ" />}
    >
      <ul className="flex flex-col gap-4">
        {HERO_SHOPS.map((shop) => (
          <li key={shop.id} className="flex items-center gap-3">
            <Truck
              aria-hidden
              strokeWidth={1.5}
              className="size-5 shrink-0 text-muted"
            />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink-strong">{shop.name}</p>
              <p className="text-label text-muted">
                {shop.items} · giao {shop.delivery}
              </p>
            </div>
            <span className="shrink-0 text-label font-semibold text-ink-strong">
              {formatVnd(shop.fee)}
            </span>
          </li>
        ))}
      </ul>
    </PanelFrame>
  );
}
