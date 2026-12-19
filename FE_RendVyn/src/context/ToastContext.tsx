'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useMotionPreset } from '@/hooks/useMotionPreset';

type ToastTone = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  tone: ToastTone;
  message: string;
}

interface ToastContextValue {
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showInfo: (message: string) => void;
}

const MAX_TOASTS = 3;
// Lỗi ở lại lâu hơn để kịp đọc.
const DURATION_MS: Record<ToastTone, number> = {
  success: 4000,
  info: 4000,
  error: 8000,
};
const TONE_ICON = {
  success: { Icon: CircleCheck, className: 'text-success' },
  error: { Icon: CircleAlert, className: 'text-danger' },
  info: { Icon: Info, className: 'text-info' },
} as const;

let nextToastId = 0;

const ToastContext = createContext<ToastContextValue | null>(null);

function ToastItem({
  toast,
  onClose,
}: {
  toast: Toast;
  onClose: (id: number) => void;
}) {
  const fade = useMotionPreset('fade');
  const { Icon, className } = TONE_ICON[toast.tone];

  useEffect(() => {
    const timer = setTimeout(() => onClose(toast.id), DURATION_MS[toast.tone]);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  return (
    <motion.li
      variants={fade}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="pointer-events-auto flex items-center gap-3 rounded-card border border-line bg-white py-1 pr-1 pl-4 shadow-card-hover"
    >
      <Icon
        aria-hidden
        strokeWidth={1.5}
        className={`size-5 shrink-0 ${className}`}
      />
      <p className="min-w-0 flex-1 py-2 break-words">{toast.message}</p>
      <button
        type="button"
        aria-label="Đóng thông báo"
        onClick={() => onClose(toast.id)}
        className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors duration-150 hover:bg-primary-50 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none"
      >
        <X aria-hidden strokeWidth={1.5} className="size-5" />
      </button>
    </motion.li>
  );
}

/** Phản hồi cho thao tác vừa bấm (BR-NOTIF-02), tách biệt với chuông thông báo. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const close = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const value = useMemo<ToastContextValue>(() => {
    const show = (tone: ToastTone) => (message: string) => {
      const id = nextToastId++;
      setToasts((current) => [
        ...current
          .filter((toast) => toast.message !== message)
          .slice(1 - MAX_TOASTS),
        { id, tone, message },
      ]);
    };
    return {
      showSuccess: show('success'),
      showError: show('error'),
      showInfo: show('info'),
    };
  }, []);

  return (
    <ToastContext value={value}>
      {children}
      {/* Nằm dưới header, tránh che thanh điều hướng và thanh hành động ở cạnh dưới. */}
      <ul
        aria-live="polite"
        aria-label="Thông báo thao tác"
        className="pointer-events-none fixed inset-x-4 top-20 z-60 flex flex-col gap-2 sm:left-auto sm:w-96"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onClose={close} />
          ))}
        </AnimatePresence>
      </ul>
    </ToastContext>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast phải nằm trong ToastProvider');
  return context;
}
