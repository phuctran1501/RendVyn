import type { Metadata } from 'next';
import { PagePlaceholder } from '@/components/common/PagePlaceholder';

export const metadata: Metadata = { title: 'Không đủ quyền truy cập' };

export default function ForbiddenPage() {
  return <PagePlaceholder title="Không đủ quyền truy cập" />;
}
