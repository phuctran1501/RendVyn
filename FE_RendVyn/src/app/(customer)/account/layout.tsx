import { AccountLayout } from '@/components/layout/AccountLayout';

export default function CustomerAccountLayout({
  children,
}: LayoutProps<'/account'>) {
  return <AccountLayout>{children}</AccountLayout>;
}
