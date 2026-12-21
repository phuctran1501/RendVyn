'use client';

import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SearchForm } from '@/components/layout/SearchForm';
import { ICON_BUTTON_CLASS } from '@/components/layout/styles';

export function FloatingSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    rootRef.current?.querySelector('input')?.focus();

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Tìm kiếm"
        aria-expanded={isOpen}
        aria-controls="floating-search"
        onClick={() => setIsOpen((open) => !open)}
        className={ICON_BUTTON_CLASS}
      >
        <Search aria-hidden strokeWidth={1.5} className="size-5" />
      </button>
      {isOpen && (
        <div
          id="floating-search"
          className="fixed top-[calc(100%+8px)] right-3 left-3 rounded-card border border-line bg-white p-3 shadow-card-hover md:absolute md:top-[calc(100%+20px)] md:right-0 md:left-auto md:w-96"
        >
          <SearchForm />
        </div>
      )}
    </div>
  );
}
