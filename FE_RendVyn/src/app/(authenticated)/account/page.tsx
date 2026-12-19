import type { Metadata } from 'next';
import { PagePlaceholder } from '@/components/common/PagePlaceholder';

export const metadata: Metadata = { title: 'Hồ sơ tài khoản' };

export default function AccountPage() {
  return <PagePlaceholder title="Hồ sơ tài khoản" />;
}
