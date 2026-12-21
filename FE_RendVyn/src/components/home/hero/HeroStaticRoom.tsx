import Image, { type StaticImageData } from 'next/image';
import type { ReactNode } from 'react';

/** Khung phòng 2:1 phủ kín khung chứa, cho bản tĩnh khi giảm chuyển động. Con của nó đặt theo % khung. */
export function HeroStaticRoom({
  src,
  children,
}: {
  src: StaticImageData;
  children?: ReactNode;
}) {
  return (
    <div className="absolute top-1/2 left-1/2 aspect-[2/1] w-[max(100cqw,200cqh)] -translate-x-1/2 -translate-y-1/2">
      <Image
        key={src.src}
        src={src}
        alt=""
        fill
        sizes="100vw"
        quality={75}
        loading="lazy"
        className="object-cover"
      />
      {children}
    </div>
  );
}
