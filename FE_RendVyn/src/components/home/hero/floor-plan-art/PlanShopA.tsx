// Màu minh hoạ chép từ mat-bang.svg của thiết kế, không phải token giao diện (người dùng đã duyệt giữ nguyên).
import type { ArtProps } from '@/components/home/hero/floor-plan-art/plan-types';

export function RugArt({ ids }: ArtProps) {
  return (
    <rect
      x="62"
      y="62"
      width="300"
      height="200"
      rx="3"
      fill={`url(#${ids.rgp})`}
      stroke="#d5cdc0"
    />
  );
}

export function SofaArt() {
  return (
    <>
      <rect x="96" y="6" width="228" height="95" rx="15" fill="#6f889a" />
      <rect x="118" y="8" width="60" height="26" rx="9" fill="#8399a9" />
      <rect x="180" y="8" width="60" height="26" rx="9" fill="#8399a9" />
      <rect x="242" y="8" width="60" height="26" rx="9" fill="#8399a9" />
      <rect x="117" y="34" width="61" height="63" rx="9" fill="#8da2b1" />
      <rect x="180" y="34" width="60" height="63" rx="9" fill="#8da2b1" />
      <rect x="242" y="34" width="61" height="63" rx="9" fill="#8da2b1" />
      <rect
        x="116"
        y="22"
        width="34"
        height="30"
        rx="7"
        fill="#e5ddd1"
        transform="rotate(14 133 37)"
      />
      <rect
        x="268"
        y="22"
        width="34"
        height="30"
        rx="7"
        fill="#e5ddd1"
        transform="rotate(-14 285 37)"
      />
    </>
  );
}

export function ArmchairArt() {
  return (
    <>
      <rect x="15" y="173" width="82" height="80" rx="38" fill="#ddd7cd" />
      <rect x="30" y="196" width="52" height="56" rx="20" fill="#f1ede6" />
    </>
  );
}
