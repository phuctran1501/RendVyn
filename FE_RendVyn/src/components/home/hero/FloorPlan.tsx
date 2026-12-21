'use client';

import { useId } from 'react';
import {
  ArmchairArt,
  FloorPlanBase,
  FloorPlanDefs,
  FloorPlanDims,
  FloorPlanPlant,
  LampArt,
  RugArt,
  ShelfArt,
  SofaArt,
  TableArt,
  type FloorPlanIds,
} from '@/components/home/hero/FloorPlanArt';
import {
  Badge,
  FloorItem,
  ShopGroup,
} from '@/components/home/hero/FloorPlanParts';
import type { HeroShopId } from '@/constants/home-plan';

/**
 * Mặt bằng phòng khách chia nhóm theo shop (A Nhà Mây, B Mộc An, C Đèn Hiên). Món của shop đang chọn
 * đậm bóng hơn (đổi sang filter bóng mạnh), các shop khác mờ xuống 16%.
 */
export function FloorPlan({
  active,
  animated = true,
}: {
  active: HeroShopId | null;
  /** Tắt hiệu ứng nảy và chuyển mờ (bản giảm chuyển động). */
  animated?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const ids: FloorPlanIds = {
    w: `${uid}w`,
    rgp: `${uid}rgp`,
    sl: `${uid}sl`,
    wd: `${uid}wd`,
    s: `${uid}s`,
    sStrong: `${uid}ss`,
  };
  const filterOf = (shop: HeroShopId) =>
    `url(#${active === shop ? ids.sStrong : ids.s})`;

  return (
    <svg
      viewBox="-44 -40 508 400"
      role="img"
      aria-label="Mặt bằng phòng khách 420 × 320 cm"
      className="h-full w-full min-[901px]:h-auto"
    >
      <FloorPlanDefs ids={ids} />
      <FloorPlanBase ids={ids} />
      <ShopGroup shop="A" active={active} animated={animated}>
        <FloorItem selected={animated && active === 'A'} index={0}>
          <RugArt ids={ids} />
        </FloorItem>
        <FloorItem
          selected={animated && active === 'A'}
          index={1}
          filter={filterOf('A')}
        >
          <SofaArt />
        </FloorItem>
        <g transform="rotate(62 56 214)">
          <FloorItem
            selected={animated && active === 'A'}
            index={2}
            filter={filterOf('A')}
          >
            <ArmchairArt />
          </FloorItem>
        </g>
        <Badge
          x={324}
          y={14}
          letter="A"
          selected={animated && active === 'A'}
        />
        <Badge
          x={20}
          y={180}
          letter="A"
          selected={animated && active === 'A'}
        />
        <Badge
          x={352}
          y={252}
          letter="A"
          selected={animated && active === 'A'}
        />
      </ShopGroup>
      <ShopGroup shop="B" active={active} animated={animated}>
        <FloorItem
          selected={animated && active === 'B'}
          index={0}
          filter={filterOf('B')}
        >
          <TableArt ids={ids} />
        </FloorItem>
        <FloorItem
          selected={animated && active === 'B'}
          index={1}
          filter={filterOf('B')}
        >
          <ShelfArt ids={ids} />
        </FloorItem>
        <Badge
          x={250}
          y={152}
          letter="B"
          selected={animated && active === 'B'}
        />
        <Badge
          x={373}
          y={112}
          letter="B"
          selected={animated && active === 'B'}
        />
      </ShopGroup>
      <ShopGroup shop="C" active={active} animated={animated}>
        <FloorItem
          selected={animated && active === 'C'}
          index={0}
          filter={filterOf('C')}
        >
          <LampArt />
        </FloorItem>
        <Badge
          x={361}
          y={26}
          letter="C"
          selected={animated && active === 'C'}
        />
      </ShopGroup>
      <FloorPlanPlant ids={ids} />
      <FloorPlanDims />
    </svg>
  );
}
