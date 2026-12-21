// Màu minh hoạ chép từ mat-bang.svg của thiết kế, không phải token giao diện (người dùng đã duyệt giữ nguyên).
import type { ArtProps } from '@/components/home/hero/floor-plan-art/plan-types';

export function FloorPlanPlant({ ids }: ArtProps) {
  return (
    <>
      <g filter={`url(#${ids.s})`}>
        <circle cx="36" cy="38" r="15" fill="#f4f2ee" />
        <path
          d="M36 38q9-15 0-34q-9 19 0 34"
          fill="#4d7048"
          transform="rotate(0 36 38)"
        />
        <path
          d="M36 38q9-15 0-34q-9 19 0 34"
          fill="#4d7048"
          transform="rotate(52 36 38)"
        />
        <path
          d="M36 38q9-15 0-34q-9 19 0 34"
          fill="#4d7048"
          transform="rotate(104 36 38)"
        />
        <path
          d="M36 38q9-15 0-34q-9 19 0 34"
          fill="#4d7048"
          transform="rotate(156 36 38)"
        />
        <path
          d="M36 38q9-15 0-34q-9 19 0 34"
          fill="#4d7048"
          transform="rotate(208 36 38)"
        />
        <path
          d="M36 38q9-15 0-34q-9 19 0 34"
          fill="#4d7048"
          transform="rotate(260 36 38)"
        />
        <path
          d="M36 38q9-15 0-34q-9 19 0 34"
          fill="#4d7048"
          transform="rotate(312 36 38)"
        />
      </g>
    </>
  );
}
