// Ảnh trang chủ nhập tĩnh để Next tối ưu và băm tên file. Map tường minh, không dùng require động.
import type { StaticImageData } from 'next/image';
import suongSom_tham from '@/assets/image/lop/suong-som/tham.png';
import suongSom_sofa from '@/assets/image/lop/suong-som/sofa.png';
import suongSom_cay from '@/assets/image/lop/suong-som/cay.png';
import suongSom_gheBanh from '@/assets/image/lop/suong-som/ghe-banh.png';
import suongSom_denSan from '@/assets/image/lop/suong-som/den-san.png';
import suongSom_keThap from '@/assets/image/lop/suong-som/ke-thap.png';
import suongSom_banTron from '@/assets/image/lop/suong-som/ban-tron.png';
import datNung_tham from '@/assets/image/lop/dat-nung/tham.png';
import datNung_sofa from '@/assets/image/lop/dat-nung/sofa.png';
import datNung_cay from '@/assets/image/lop/dat-nung/cay.png';
import datNung_gheBanh from '@/assets/image/lop/dat-nung/ghe-banh.png';
import datNung_denSan from '@/assets/image/lop/dat-nung/den-san.png';
import datNung_keThap from '@/assets/image/lop/dat-nung/ke-thap.png';
import datNung_banTron from '@/assets/image/lop/dat-nung/ban-tron.png';
import reuKhoi_tham from '@/assets/image/lop/reu-khoi/tham.png';
import reuKhoi_sofa from '@/assets/image/lop/reu-khoi/sofa.png';
import reuKhoi_cay from '@/assets/image/lop/reu-khoi/cay.png';
import reuKhoi_gheBanh from '@/assets/image/lop/reu-khoi/ghe-banh.png';
import reuKhoi_denSan from '@/assets/image/lop/reu-khoi/den-san.png';
import reuKhoi_keThap from '@/assets/image/lop/reu-khoi/ke-thap.png';
import reuKhoi_banTron from '@/assets/image/lop/reu-khoi/ban-tron.png';
import bong_sofa from '@/assets/image/bong/sofa.png';
import bong_cay from '@/assets/image/bong/cay.png';
import bong_gheBanh from '@/assets/image/bong/ghe-banh.png';
import bong_denSan from '@/assets/image/bong/den-san.png';
import bong_keThap from '@/assets/image/bong/ke-thap.png';
import bong_banTron from '@/assets/image/bong/ban-tron.png';
import phongTrong from '@/assets/image/phong/phong-trong.jpg';
import phongTrongToi from '@/assets/image/phong/phong-trong-toi.jpg';
import phongDuDoSuongSom from '@/assets/image/phong/phong-du-do-suong-som.jpg';
import phongDuDoDatNung from '@/assets/image/phong/phong-du-do-dat-nung.jpg';
import phongDuDoReuKhoi from '@/assets/image/phong/phong-du-do-reu-khoi.jpg';
import banChuNhatThot from '@/assets/image/san-pham/6-ban-chu-nhat-thot.jpg';

type PaletteId = 'suong-som' | 'dat-nung' | 'reu-khoi';

/** Ảnh một món theo bảng màu: PALETTE_LAYER_IMAGES[bảng màu][tên món]. */
export const PALETTE_LAYER_IMAGES: Record<
  PaletteId,
  Record<string, StaticImageData>
> = {
  'suong-som': {
    tham: suongSom_tham,
    sofa: suongSom_sofa,
    cay: suongSom_cay,
    'ghe-banh': suongSom_gheBanh,
    'den-san': suongSom_denSan,
    'ke-thap': suongSom_keThap,
    'ban-tron': suongSom_banTron,
  },
  'dat-nung': {
    tham: datNung_tham,
    sofa: datNung_sofa,
    cay: datNung_cay,
    'ghe-banh': datNung_gheBanh,
    'den-san': datNung_denSan,
    'ke-thap': datNung_keThap,
    'ban-tron': datNung_banTron,
  },
  'reu-khoi': {
    tham: reuKhoi_tham,
    sofa: reuKhoi_sofa,
    cay: reuKhoi_cay,
    'ghe-banh': reuKhoi_gheBanh,
    'den-san': reuKhoi_denSan,
    'ke-thap': reuKhoi_keThap,
    'ban-tron': reuKhoi_banTron,
  },
};

/** Bóng đổ của món (không có bóng cho thảm). */
export const SHADOW_IMAGES: Record<string, StaticImageData> = {
  sofa: bong_sofa,
  cay: bong_cay,
  'ghe-banh': bong_gheBanh,
  'den-san': bong_denSan,
  'ke-thap': bong_keThap,
  'ban-tron': bong_banTron,
};

export const ROOM_IMAGES = {
  empty: phongTrong,
  emptyDark: phongTrongToi,
  furnished: {
    'suong-som': phongDuDoSuongSom,
    'dat-nung': phongDuDoDatNung,
    'reu-khoi': phongDuDoReuKhoi,
  } satisfies Record<PaletteId, StaticImageData>,
} as const;

export const SQUARE_TABLE_IMAGE = banChuNhatThot;
