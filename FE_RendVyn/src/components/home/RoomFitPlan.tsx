import { ROOM_FIT_SET, type RoomFitKind } from '@/constants/home-room-fit';
import { cn } from '@/lib/utils';

const VIEW = { width: 410, height: 220 };
const AREA = { x: 30, y: 10, width: 340, height: 170 };
const MOVE = 'transition-all duration-300 motion-reduce:transition-none';

interface RoomFitPlanProps {
  width: number;
  depth: number;
  kind: RoomFitKind;
}

/** Mặt bằng mini: khung phòng theo số nhập, khối bộ phòng khách 360 x 235 sát tường trên. */
export function RoomFitPlan({ width, depth, kind }: RoomFitPlanProps) {
  const scale = Math.min(
    AREA.width / Math.max(width, ROOM_FIT_SET.width),
    AREA.height / Math.max(depth, ROOM_FIT_SET.depth),
  );
  const room = { w: width * scale, h: depth * scale };
  const left = AREA.x + (AREA.width - room.w) / 2;
  const set = {
    x: left + ((width - ROOM_FIT_SET.width) / 2) * scale,
    w: ROOM_FIT_SET.width * scale,
    h: ROOM_FIT_SET.depth * scale,
  };
  const short = kind === 'short';
  const walkTop = AREA.y + set.h;
  const dimY = AREA.y + room.h + 14;
  const dimX = left + room.w + 14;
  const mid = (a: number, b: number) => (a + b) / 2;

  return (
    <svg
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      role="img"
      aria-label={`Mặt bằng phòng ${width} nhân ${depth} cm`}
      className="h-[200px] w-full"
    >
      <rect
        className={cn('fill-white stroke-line-strong', MOVE)}
        style={{ x: left, y: AREA.y, width: room.w, height: room.h }}
        strokeWidth={1.5}
      />
      {!short && depth > ROOM_FIT_SET.depth && (
        <rect
          className={cn('fill-accent-soft', MOVE)}
          style={{ x: left, y: walkTop, width: room.w, height: room.h - set.h }}
        />
      )}
      <rect
        className={cn(
          MOVE,
          short
            ? 'fill-danger/10 stroke-danger'
            : 'fill-primary-100 stroke-primary',
        )}
        style={{ x: set.x, y: AREA.y, width: set.w, height: set.h }}
        strokeWidth={1.5}
      />
      <g className="stroke-accent-strong" strokeWidth={1.5}>
        <line x1={left} x2={left + room.w} y1={dimY} y2={dimY} />
        <line x1={left} x2={left} y1={dimY - 4} y2={dimY + 4} />
        <line
          x1={left + room.w}
          x2={left + room.w}
          y1={dimY - 4}
          y2={dimY + 4}
        />
        <line x1={dimX} x2={dimX} y1={AREA.y} y2={AREA.y + room.h} />
        <line x1={dimX - 4} x2={dimX + 4} y1={AREA.y} y2={AREA.y} />
        <line
          x1={dimX - 4}
          x2={dimX + 4}
          y1={AREA.y + room.h}
          y2={AREA.y + room.h}
        />
      </g>
      <text
        x={mid(left, left + room.w)}
        y={dimY + 15}
        textAnchor="middle"
        fontSize={12}
        className="fill-accent-strong"
      >
        {width} cm
      </text>
      <text
        x={dimX + 14}
        y={mid(AREA.y, AREA.y + room.h)}
        textAnchor="middle"
        fontSize={12}
        transform={`rotate(-90 ${dimX + 14} ${mid(AREA.y, AREA.y + room.h)})`}
        className="fill-accent-strong"
      >
        {depth} cm
      </text>
    </svg>
  );
}
