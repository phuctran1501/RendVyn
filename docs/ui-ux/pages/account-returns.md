---
status: approved
updated: 2026-12-17
route: "/account/returns"
roles: ["CUSTOMER"]
stories: ["US-14", "US-18"]
---

# Yêu cầu trả hàng và hoàn tiền của tôi

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/account/returns/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép khách hàng theo dõi tiến trình tất cả yêu cầu trả hàng/hoàn tiền đã gửi theo từng món, xem lý do từ chối của shop và mở khiếu nại tranh chấp nếu bị từ chối hoặc quá hạn phản hồi `3 ngày`.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Danh sách yêu cầu trả hàng | Hiển thị mã yêu cầu, mã đơn, sản phẩm, số tiền hoàn dự kiến (`subtotal - allocatedDiscount`), `ReturnRequestStatus`, ảnh bằng chứng (Signed URL) | `GET /api/returns/me`, `GET /api/storage/private-files/:id` | Phân trang `data.items` |
| Hộp thoại mở tranh chấp | Cho phép mở tranh chấp khi yêu cầu bị `REJECTED` (trong `K=3 ngày`) hoặc `PENDING` quá hạn `3 ngày` | `POST /api/disputes`, `POST /api/storage/private-files` | Bổ sung giải trình/bằng chứng mới |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Mở tranh chấp với sàn | `AlertTriangle` | Mở modal nhập lý do + bằng chứng, gọi `POST /api/disputes` rồi chuyển `/account/disputes/[id]` | Chỉ hiện khi `REJECTED` trong hạn `K` ngày hoặc quá hạn `3 ngày`; `disabled` + loading khi gửi | `CUSTOMER` (chủ sở hữu) |
| Xem chi tiết đơn gốc | `ExternalLink` | Điều hướng tới `/account/orders/[id]` | Không | `CUSTOMER` (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Hộp thoại mở tranh chấp | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 4 thẻ yêu cầu trả hàng nền `surface`.
- **Rỗng:** Hiển thị icon `RotateCcw` (24px), câu *"Bạn chưa có yêu cầu trả hàng/hoàn tiền nào."* và nút `Xem đơn hàng của tôi` dẫn tới `/account/orders`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/account/returns`; thiếu quyền `CUSTOMER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Nội dung mở tranh chấp | Bắt buộc, `10`–`1000` ký tự | *"Vui lòng mô tả chi tiết lý do tranh chấp (tối thiểu 10 ký tự)."* |
| Quá hạn `K=3 ngày` kháng nghị | BE trả `409` | *"Đã quá thời hạn mở tranh chấp cho yêu cầu trả hàng này."* |

## Responsive

- **320px / 375px:** Danh sách thẻ 1 cột, padding `16px`, hiển thị thanh điều hướng dưới.
- **768px / 1280px:** Sidebar tài khoản trái + danh sách bảng/thẻ phải trong container `1280px`.

## Tiêu chí nghiệm thu

- [ ] Danh sách hiển thị đúng trạng thái `ReturnRequestStatus` và số tiền hoàn thực trả của từng món (`US-14`).
- [ ] Khi yêu cầu ở `REJECTED` hoặc `PENDING` quá hạn `3 ngày`, khách mở được tranh chấp sang `OPEN` (`US-15`, `US-18`).
