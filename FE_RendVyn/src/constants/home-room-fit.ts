// Bộ phòng khách mẫu khớp mặt bằng cảnh 4-5 (phòng 420 x 320, lối đi 85 cm). Đơn vị cm.
export const ROOM_FIT_SET = { width: 360, depth: 235 } as const;
export const ROOM_FIT_MIN_WALKWAY = 60;
export const ROOM_FIT_DEFAULT = { width: 420, depth: 320 } as const;
export const ROOM_FIT_LIMIT = { min: 100, max: 2000 } as const;

export type RoomFitKind = 'fit' | 'short' | 'tight';
export interface RoomFitResult {
  kind: RoomFitKind;
  cm: number;
}

export function evaluateRoomFit(width: number, depth: number): RoomFitResult {
  if (width < ROOM_FIT_SET.width || depth < ROOM_FIT_SET.depth) {
    return {
      kind: 'short',
      cm: Math.max(ROOM_FIT_SET.width - width, ROOM_FIT_SET.depth - depth),
    };
  }
  const walkway = depth - ROOM_FIT_SET.depth;
  return {
    kind: walkway < ROOM_FIT_MIN_WALKWAY ? 'tight' : 'fit',
    cm: walkway,
  };
}

export function roomFitMessage({ kind, cm }: RoomFitResult) {
  if (kind === 'short') {
    return `Tường hụt ${cm} cm, bộ phòng khách này chưa đặt vừa.`;
  }
  if (kind === 'tight') {
    return `Vừa tường nhưng lối đi chỉ còn ${cm} cm, hơi chật`;
  }
  return `Vừa phòng khách, còn lối đi ${cm} cm`;
}
