---
status: approved
updated: 2026-12-17
route: "/admin/payments"
roles: ["ADMIN"]
stories: ["US-13"]
---

# Giám sát thanh toán và thử lại hoàn tiền Stripe (`ADMIN`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/payments/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép quản trị viên giám sát tất cả giao dịch thanh toán (`PaymentMethod`, `PaymentStatus`, cả trường hợp webhook đến muộn `LATE_PAYMENT_AFTER_EXPIRY`) và theo dõi/thử lại các bản ghi hoàn tiền `RefundRecord` đang ở trạng thái `FAILED` khi gọi Stripe Test Mode gặp lỗi (`BR-PAY-06`).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bộ lọc giao dịch & hoàn tiền | Lọc theo `PaymentStatus`, `PaymentMethod`, trạng thái `RefundStatus = FAILED` | `GET /api/admin/payments` | Phân trang `data.items` |
| Bảng giao dịch & `RefundRecord` | Mã giao dịch, các đơn con liên kết, số tiền `VND`, `PaymentStatus`, danh sách `RefundRecord` (`STRIPE`/`MANUAL_BANK_TRANSFER`, `RefundStatus`, minh chứng COD Signed URL) | `GET /api/admin/payments`, `GET /api/storage/private-files/:id`, `POST /api/admin/refunds/:id/retry` | Làm nổi bật `RefundRecord = FAILED` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Thử lại hoàn tiền Stripe | `RotateCcw` | Hộp thoại xác nhận rồi gọi `POST /api/admin/refunds/:id/retry` | Chỉ hiện khi `RefundMethod === STRIPE` & `RefundStatus === FAILED`; `disabled` + loading | `ADMIN` |
| Xem minh chứng hoàn `COD` | `FileImage` | Gọi `GET /api/storage/private-files/:id` mở ảnh chuyển khoản riêng tư | Chỉ hiện khi có `proofFileId` | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Hộp thoại xác nhận thử lại hoàn tiền | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 6 dòng giao dịch thanh toán nền `surface`.
- **Rỗng:** Hiển thị icon `CreditCard` (24px), câu *"Chưa có giao dịch thanh toán nào khớp bộ lọc."* và nút `Xem tất cả giao dịch`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Bấm thử lại cho `RefundRecord` đã `SUCCEEDED` | BE trả `409` | *"Giao dịch hoàn tiền này đã hoàn tất trước đó."* |
| Lỗi kết nối Stripe khi retry | BE giữ nguyên `FAILED` và trả thông báo lỗi | Hiển thị lỗi từ Stripe để `ADMIN` xử lý sau |

## Responsive

- **320px / 375px:** Bảng giao dịch có khung cuộn ngang riêng (hoặc thẻ tóm tắt 1 cột), nút retry cao `>= 44px`.
- **768px / 1280px:** Sidebar trái `248px`, bảng đầy đủ cột.

## Tiêu chí nghiệm thu

- [ ] Khi hoàn tiền Stripe lỗi, `RefundRecord` xuất hiện với trạng thái `FAILED` trên `/admin/payments` và nút `Thử lại hoàn tiền Stripe` (`US-13`).
- [ ] Bấm thử lại thành công chuyển `RefundRecord` sang `SUCCEEDED` và cập nhật `PaymentStatus` tương ứng (`US-13`).
