import { ShopLayout } from '@/components/layout/ShopLayout';

export default function PublicLayout({ children }: LayoutProps<'/'>) {
  return <ShopLayout>{children}</ShopLayout>;
}
