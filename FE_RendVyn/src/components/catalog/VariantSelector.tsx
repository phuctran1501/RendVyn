import { useId } from 'react';
import type { ProductVariant } from '@/api/catalogApi';
import { formatDimensionsCm } from '@/utils/format';
import { getVariantLabel, isVariantBuyable } from '@/utils/product';

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedId: string | undefined;
  onSelect: (variantId: string) => void;
}

export function VariantSelector({
  variants,
  selectedId,
  onSelect,
}: VariantSelectorProps) {
  const groupName = useId();

  return (
    <fieldset className="flex min-w-0 flex-col">
      <legend className="mb-2 font-semibold">Màu sắc, chất liệu</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {variants.map((variant) => (
          <label
            key={variant.id}
            className="flex min-h-11 min-w-0 cursor-pointer flex-col rounded-control border border-line bg-white px-4 py-2 transition-colors duration-150 hover:border-line-strong has-checked:border-primary has-checked:bg-primary-50 has-focus-visible:ring-2 has-focus-visible:ring-primary-light has-disabled:cursor-not-allowed has-disabled:bg-surface has-disabled:text-muted"
          >
            <input
              type="radio"
              name={groupName}
              value={variant.id}
              checked={variant.id === selectedId}
              disabled={!isVariantBuyable(variant)}
              onChange={() => onSelect(variant.id)}
              className="sr-only"
            />
            <span className="break-words">{getVariantLabel(variant)}</span>
            <span className="text-label text-muted">
              {formatDimensionsCm(
                variant.widthCm,
                variant.depthCm,
                variant.heightCm,
              )}
              {!isVariantBuyable(variant) && ', hết hàng'}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
