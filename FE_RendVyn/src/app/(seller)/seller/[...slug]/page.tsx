import { PagePlaceholder } from '@/components/common/PagePlaceholder';

// Tạm bắt mọi trang chưa dựng dưới /seller/*. Trang thật tự được ưu tiên; đủ trang thì xóa file này để đường dẫn sai trả về 404.
export default function PendingSellerPage() {
  return <PagePlaceholder title="Kênh nhà bán hàng" />;
}
