'use client';

import { Box } from 'lucide-react';
import Image from 'next/image';
import { ROOM_IMAGES } from '@/constants/home-images';
import { openRoomFitDialog } from '@/hooks/useRoomFitDialog';

/** Khối cuối trang chủ: ảnh phòng trống tràn ngang, mời nhập kích thước phòng. Liền footer. */
export function HomeRoomFitCta() {
  return (
    <section
      aria-labelledby="home-room-fit"
      className="relative flex min-h-[560px] flex-col items-center overflow-hidden px-4 pt-24 text-center sm:min-h-svh sm:pt-[140px]"
    >
      <Image
        src={ROOM_IMAGES.empty}
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-[50%_60%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-b from-page/85 via-page/30 to-transparent"
      />
      <div className="relative flex flex-col items-center gap-4">
        <h2
          id="home-room-fit"
          className="text-center text-[clamp(2.25rem,5vw,4.5rem)] leading-tight font-bold text-balance text-ink-strong sm:text-nowrap"
        >
          Phòng bạn còn trống chỗ nào?
        </h2>
        <p className="max-w-[44rem] text-title font-normal text-pretty text-ink">
          Nhập chiều dài, chiều rộng. Vài giây sau bạn biết bộ sofa này có vừa
          không.
        </p>
        <button
          type="button"
          onClick={openRoomFitDialog}
          className="mt-2 inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-ink px-8 text-body font-semibold text-white transition-colors duration-150 hover:bg-ink-strong focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <Box aria-hidden strokeWidth={1.5} className="size-5" />
          Thử trong phòng của bạn
        </button>
      </div>
    </section>
  );
}
