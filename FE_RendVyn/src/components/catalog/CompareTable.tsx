'use client';

import { ExternalLink, X } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import type { CompareProduct, CompareVariant } from '@/api/catalogApi';
import { CompareAddToCart } from '@/components/catalog/CompareAddToCart';
import { ProductDimensionTag } from '@/components/catalog/ProductDimensionTag';
import { MediaImage } from '@/components/common/MediaImage';
import { ICON_BUTTON_CLASS } from '@/components/layout/styles';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { ROUTES } from '@/constants/routes';
import { formatDimensionsCm, formatVnd } from '@/utils/format';
import {
  formatRating,
  getVariantLabel,
  isVariantBuyable,
} from '@/utils/product';

const ROW_HEADER_CLASS =
  'sticky left-0 z-10 w-24 min-w-24 border-r border-line bg-white p-3 text-left align-top text-label text-muted md:w-40';

interface CompareTableProps {
  products: CompareProduct[];
  onRemove: (productId: string) => void;
}

export function CompareTable({ products, onRemove }: CompareTableProps) {
  const [variantIndexes, setVariantIndexes] = useState<Record<string, number>>(
    {},
  );

  const columns = products.map((product) => {
    const firstBuyable = product.variants.findIndex(isVariantBuyable);
    const index = variantIndexes[product.id] ?? Math.max(firstBuyable, 0);
    return {
      product,
      index,
      variant: product.variants[index] as CompareVariant | undefined,
    };
  });
  type Column = (typeof columns)[number];

  const rows: { label: string; render: (column: Column) => ReactNode }[] = [
    {
      label: 'Giá bán',
      render: ({ variant }) =>
        variant && (
          <span className="font-bold text-primary">
            {formatVnd(variant.priceVnd)}
          </span>
        ),
    },
    {
      label: 'Kích thước',
      render: ({ variant }) => variant && <ProductDimensionTag {...variant} />,
    },
    {
      label: 'Biến thể',
      render: ({ product, variant, index }) =>
        product.variants.length > 1 ? (
          <Select
            aria-label={`Biến thể của ${product.name}`}
            value={index}
            onChange={(event) =>
              setVariantIndexes((current) => ({
                ...current,
                [product.id]: Number(event.target.value),
              }))
            }
          >
            {product.variants.map((item, itemIndex) => (
              <option key={itemIndex} value={itemIndex}>
                {`${getVariantLabel(item)}, ${formatDimensionsCm(item.widthCm, item.depthCm, item.heightCm)}`}
              </option>
            ))}
          </Select>
        ) : (
          variant && getVariantLabel(variant)
        ),
    },
    { label: 'Chất liệu', render: ({ variant }) => variant?.material },
    { label: 'Màu sắc', render: ({ variant }) => variant?.color },
    { label: 'Cửa hàng', render: ({ product }) => product.shop.name },
    {
      label: 'Đánh giá',
      render: ({ product }) =>
        product.averageRating
          ? formatRating(product.averageRating)
          : 'Chưa có đánh giá',
    },
    {
      label: 'Tồn kho',
      render: ({ variant }) =>
        variant && isVariantBuyable(variant) ? (
          `Còn ${variant.availableStock.toLocaleString('vi-VN')}`
        ) : (
          <Badge>Hết hàng</Badge>
        ),
    },
  ];

  return (
    <div
      role="region"
      aria-label="Bảng so sánh sản phẩm"
      tabIndex={0}
      className="relative overflow-x-auto rounded-card border border-line bg-white focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
    >
      <table className="w-full table-fixed border-collapse">
        <thead>
          <tr>
            <th scope="col" className={ROW_HEADER_CLASS}>
              Sản phẩm
            </th>
            {columns.map(({ product, index, variant }) => (
              <th
                key={product.id}
                scope="col"
                className="w-48 p-3 text-left align-top font-normal"
              >
                <div className="flex flex-col gap-3">
                  <div className="relative">
                    <MediaImage
                      src={product.thumbnailUrl}
                      alt={product.name}
                      className="aspect-square rounded-control"
                    />
                    <button
                      type="button"
                      aria-label={`Xóa ${product.name} khỏi so sánh`}
                      onClick={() => onRemove(product.id)}
                      className={`${ICON_BUTTON_CLASS} absolute! top-1 right-1 border border-line bg-white`}
                    >
                      <X aria-hidden strokeWidth={1.5} className="size-5" />
                    </button>
                  </div>
                  <p
                    title={product.name}
                    className="line-clamp-2 min-h-12 font-semibold break-words"
                  >
                    {product.name}
                  </p>
                  <Button
                    asChild
                    variant="secondary"
                    className="px-3 text-label"
                  >
                    <Link href={ROUTES.PRODUCT_DETAIL(product.slug)}>
                      <ExternalLink aria-hidden strokeWidth={1.5} />
                      Xem chi tiết
                    </Link>
                  </Button>
                  <CompareAddToCart
                    key={index}
                    product={product}
                    variant={variant}
                  />
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, render }) => (
            <tr key={label} className="border-t border-line">
              <th scope="row" className={ROW_HEADER_CLASS}>
                {label}
              </th>
              {columns.map((column) => (
                <td
                  key={column.product.id}
                  className="p-3 align-top break-words"
                >
                  {render(column)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
