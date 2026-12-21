'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, ShieldCheck, Store, User } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { LogoutDialog } from '@/components/layout/LogoutDialog';
import { ICON_BUTTON_CLASS } from '@/components/layout/styles';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { NavItem } from '@/constants/navigation';
import { USER_ROLE } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { useMotionPreset } from '@/hooks/useMotionPreset';

const MENU_ITEMS: NavItem[] = [
  { href: ROUTES.ACCOUNT, label: 'Tài khoản', icon: User },
  {
    href: ROUTES.SELLER,
    label: 'Kênh nhà bán hàng',
    icon: Store,
    role: USER_ROLE.SELLER,
  },
  {
    href: ROUTES.ADMIN,
    label: 'Trang quản trị',
    icon: ShieldCheck,
    role: USER_ROLE.ADMIN,
  },
];

const MENU_ITEM_CLASS =
  'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-control px-3 text-left transition-colors duration-150 hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-light focus-visible:outline-none [&_svg]:size-5 [&_svg]:shrink-0';

function LoginLink() {
  return (
    <>
      <Link
        href={ROUTES.LOGIN}
        aria-label="Đăng nhập"
        className={`${ICON_BUTTON_CLASS} sm:hidden`}
      >
        <User aria-hidden strokeWidth={1.5} className="size-5" />
      </Link>
      <Button
        asChild
        variant="secondary"
        className="hidden shrink-0 whitespace-nowrap sm:inline-flex"
      >
        <Link href={ROUTES.LOGIN}>Đăng nhập</Link>
      </Button>
    </>
  );
}

export function AccountMenu() {
  const { status, user, hasRole } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const fade = useMotionPreset('fade');

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (status === 'loading')
    return <Skeleton className="size-11 rounded-full" />;
  if (!user) return <LoginLink />;

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(event) => {
        // Tab ra khỏi menu thì đóng. relatedTarget null là bấm vào vùng trống, đã xử lý ở pointerdown.
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setIsOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label="Menu tài khoản"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen((current) => !current)}
        className={ICON_BUTTON_CLASS}
      >
        <User aria-hidden strokeWidth={1.5} className="size-5" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={menuId}
            variants={fade}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute top-full right-0 z-40 mt-2 flex w-64 flex-col rounded-card border border-line bg-white p-2 shadow-card-hover"
          >
            <div className="mb-2 border-b border-line px-3 pt-1 pb-3">
              <p className="truncate font-semibold" title={user.fullName}>
                {user.fullName}
              </p>
              <p className="truncate text-label text-muted" title={user.email}>
                {user.email}
              </p>
            </div>
            {MENU_ITEMS.filter(({ role }) => !role || hasRole(role)).map(
              ({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setIsOpen(false)}
                  className={MENU_ITEM_CLASS}
                >
                  <Icon aria-hidden strokeWidth={1.5} />
                  {label}
                </Link>
              ),
            )}
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIsLogoutOpen(true);
              }}
              className={MENU_ITEM_CLASS}
            >
              <LogOut aria-hidden strokeWidth={1.5} />
              Đăng xuất
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <LogoutDialog open={isLogoutOpen} onOpenChange={setIsLogoutOpen} />
    </div>
  );
}
