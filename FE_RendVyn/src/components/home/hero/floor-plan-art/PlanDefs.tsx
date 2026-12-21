// Màu minh hoạ chép từ mat-bang.svg của thiết kế, không phải token giao diện (người dùng đã duyệt giữ nguyên).
import type { ArtProps } from '@/components/home/hero/floor-plan-art/plan-types';

export function FloorPlanDefs({ ids }: ArtProps) {
  return (
    <defs>
      <pattern id={ids.w} width="84" height="32" patternUnits="userSpaceOnUse">
        <rect width="84" height="32" fill="#e6d3b8" />
        <rect width="84" height="16" fill="#e1ccae" />
        <path
          d="M0 0H84M0 16H84M50 0V16M18 16V32"
          stroke="#cdb490"
          strokeWidth=".7"
        />
        <path
          d="M4 5h30M56 10h22M24 22h40M2 27h12"
          stroke="#d6bf9d"
          strokeWidth=".6"
        />
      </pattern>
      <pattern id={ids.rgp} width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="#ece7df" />
        <path d="M0 2h6M0 5h6" stroke="#ded7cc" strokeWidth="1" />
      </pattern>
      <linearGradient id={ids.sl} x1="0" x2="1">
        <stop stopColor="#fff" stopOpacity=".62" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={ids.wd} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#cda878" />
        <stop offset="1" stopColor="#b98f5e" />
      </linearGradient>
      <filter id={ids.s} x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow
          dx="1.5"
          dy="2"
          stdDeviation="1.5"
          floodColor="#3a2a18"
          floodOpacity=".16"
        />
      </filter>
      <filter id={ids.sStrong} x="-30%" y="-30%" width="170%" height="170%">
        <feDropShadow
          dx="2"
          dy="3"
          stdDeviation="2"
          floodColor="#3a2a18"
          floodOpacity=".28"
        />
      </filter>
    </defs>
  );
}
