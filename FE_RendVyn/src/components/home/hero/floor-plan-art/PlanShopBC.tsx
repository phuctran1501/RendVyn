// Màu minh hoạ chép từ mat-bang.svg của thiết kế, không phải token giao diện (người dùng đã duyệt giữ nguyên).
import type { ArtProps } from '@/components/home/hero/floor-plan-art/plan-types';

export function TableArt({ ids }: ArtProps) {
  return (
    <>
      <circle cx="210" cy="185" r="50" fill={`url(#${ids.wd})`} />
      <path
        d="M168 172q42-16 84 0M163 188q47-14 94 0M172 206q38-12 76 0"
        fill="none"
        stroke="#a9804f"
        strokeWidth=".8"
      />
      <rect
        x="180"
        y="180"
        width="25"
        height="18"
        rx="1.500"
        fill="#f7f5f1"
        transform="rotate(-9 190 188)"
      />
      <circle cx="226" cy="172" r="10" fill="#d9cfc1" />
      <path
        d="M226 172l-9-9M226 172l10-10M226 172l12 5M226 172l-5 12"
        stroke="#66805a"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  );
}

export function ShelfArt({ ids }: ArtProps) {
  return (
    <>
      <rect
        x="372"
        y="112"
        width="45"
        height="180"
        rx="3"
        fill={`url(#${ids.wd})`}
      />
      <path d="M372 172h45M372 232h45" stroke="#a9804f" strokeWidth=".8" />
      <circle cx="395" cy="142" r="11" fill="#d9cfc1" />
    </>
  );
}

export function LampArt() {
  return (
    <>
      <circle cx="350" cy="130" r="0" />
      <circle cx="345" cy="42" r="19" fill="#fbf7ee" stroke="#e7dcc6" />
      <circle cx="345" cy="42" r="4" fill="#b98f5e" />
    </>
  );
}
