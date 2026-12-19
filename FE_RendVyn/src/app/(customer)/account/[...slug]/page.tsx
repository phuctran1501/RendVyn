import { PagePlaceholder } from '@/components/common/PagePlaceholder';

// Tạm bắt mọi trang chưa dựng dưới /account/*. Trang thật tự được ưu tiên; đủ trang thì xóa file này để đường dẫn sai trả về 404.
export default function PendingAccountPage() {
  return <PagePlaceholder title="Tài khoản" />;
}
