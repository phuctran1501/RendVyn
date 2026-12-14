---
status: draft
updated: 2026-12-08
---

# Quy tắc nghiệp vụ

Nguồn chuẩn cho mọi quy tắc nghiệp vụ. Giá trị trạng thái và loại thông báo nằm ở [enum.md](enum.md). Vai trò và quyền nằm ở [rbac-matrix.md](../architecture/rbac-matrix.md). Bối cảnh sản phẩm nằm ở [PRODUCT.md](../../PRODUCT.md).

<!--
Hướng dẫn điền:
- Chia theo nhóm nghiệp vụ, mỗi nhóm một mục cấp 2, ví dụ Tài khoản, Đơn hàng, Thanh toán.
- Mỗi quy tắc một gạch đầu dòng, có mã BR-<NHÓM>-<số> để user story và test tham chiếu.
- Viết cụ thể đến mức kiểm tra được: con số, trạng thái, ai được làm, khi nào bị chặn, mã lỗi HTTP nếu đã biết.
- Luồng có nhiều trạng thái thì vẽ stateDiagram-v2 bằng Mermaid, tên trạng thái khớp enum.md.
- Điểm chưa quyết được thì đưa xuống mục "Chưa chốt", không đoán.
- Giai đoạn 4 sẽ rút gọn file này thành mục "Quy tắc quan trọng nhất" trong .agents/rules/business.md.
-->

## Mẫu một nhóm nghiệp vụ

<!-- Xóa mục mẫu này khi đã có nhóm thật. -->

### <Tên nhóm>

```mermaid
stateDiagram-v2
  [*] --> TRANG_THAI_DAU: <hành động>
  TRANG_THAI_DAU --> TRANG_THAI_SAU: <ai> <làm gì>
  TRANG_THAI_SAU --> [*]
```

- **BR-<NHÓM>-01:** <Quy tắc>.
- **BR-<NHÓM>-02:** <Quy tắc>.

## Quy tắc chung

<!-- Quy tắc áp dụng cho mọi nhóm: ẩn thay vì xóa, thời gian lưu UTC, thông báo lỗi không làm hỏng nghiệp vụ chính. -->

_Chưa điền._

## Chưa chốt

<!-- Mỗi dòng: câu hỏi cần trả lời, hành vi hiện tại nếu đã có code, ai quyết. Agent không tự quyết các điểm này. -->

_Chưa có._
