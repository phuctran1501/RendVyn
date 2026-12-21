'use client';

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useId, useState, type SubmitEvent } from 'react';
import { ICON_BUTTON_CLASS } from '@/components/layout/styles';
import { Input } from '@/components/ui/input';
import { MAX_KEYWORD_LENGTH } from '@/constants/product-filters';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

export function SearchForm() {
  const router = useRouter();
  const inputId = useId();
  const errorId = useId();
  const [value, setValue] = useState('');

  const keyword = value.trim();
  const isTooLong = keyword.length > MAX_KEYWORD_LENGTH;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!keyword || isTooLong) return;
    router.push(`${ROUTES.PRODUCTS}?${new URLSearchParams({ q: keyword })}`);
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        Tìm sản phẩm
      </label>
      <Input
        id={inputId}
        type="search"
        placeholder="Tìm sản phẩm"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-invalid={isTooLong || undefined}
        aria-describedby={isTooLong ? errorId : undefined}
        className="pr-12"
      />
      <button
        type="submit"
        aria-label="Tìm kiếm"
        disabled={!keyword || isTooLong}
        className={cn(
          ICON_BUTTON_CLASS,
          'absolute top-0 right-0 disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent',
        )}
      >
        <Search aria-hidden strokeWidth={1.5} className="size-5" />
      </button>
      {isTooLong && (
        <p id={errorId} className="mt-1 text-label text-danger-strong">
          Từ khóa tối đa {MAX_KEYWORD_LENGTH} ký tự.
        </p>
      )}
    </form>
  );
}
