'use client';

import { MessageCircle } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

/** Nút trợ lý góc phải dưới trang chủ. Chưa có API chatbot nên chỉ báo sắp có. */
export function HomeChatButton() {
  const { showInfo } = useToast();

  return (
    <button
      type="button"
      aria-label="Trò chuyện với trợ lý"
      onClick={() => showInfo('Trợ lý trò chuyện sắp có.')}
      className="fixed right-4 bottom-[calc(65px+1rem+env(safe-area-inset-bottom))] z-40 inline-flex size-12 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink shadow-card transition-colors duration-150 hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none md:bottom-[76px]"
    >
      <MessageCircle aria-hidden strokeWidth={1.5} className="size-6" />
    </button>
  );
}
