import type { Metadata } from 'next';
import { PagePlaceholder } from '@/components/common/PagePlaceholder';

export const metadata: Metadata = { title: 'Sản phẩm' };

export default function ProductsPage() {
  return <PagePlaceholder title="Sản phẩm" />;
}
