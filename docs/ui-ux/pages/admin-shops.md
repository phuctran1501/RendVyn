---
status: approved
updated: 2026-12-17
route: "/admin/shops"
roles: ["ADMIN"]
stories: ["US-07"]
---

# Kiểm duyệt và tạm khóa cửa hàng (`ADMIN`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/shops/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép quản trị viên xem danh sách cửa hàng theo `ShopApprovalStatus` (`PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `SUSPENDED`), kiểm tra hồ sơ xác minh riêng tư qua Signed URL (`PrivateFile`), và thực hiện duyệt (`APPROVED`), từ chối (`REJECTED` kèm lý do) hoặc tạm khóa (`SUSPENDED`)/mở khóa cửa hàng vi phạm.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bộ lọc theo `ShopApprovalStatus` & Tìm kiếm | Lọc hàng chờ duyệt và cửa hàng đang hoạt động/tạm khóa | `GET /api/admin/shops` | Phân trang `data.items` |
| Bảng cửa hàng & Ngăn kéo xem hồ sơ xác minh | Xem thông tin shop, chủ sở hữu, xem giấy tờ xác minh qua Signed URL ngắn hạn (`PrivateFile`) | `GET /api/admin/shops`, `GET /api/storage/private-files/:id`, `PATCH /api/admin/shops/:id/review` | Không dùng URL công khai cho giấy tờ xác minh |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Xem hồ sơ xác minh | `FileCheck` | Mở ngăn kéo chi tiết, gọi `GET /api/storage/private-files/:id` lấy Signed URL | `disabled` khi đang tải | `ADMIN` |
| Duyệt mở cửa hàng (`APPROVED`) | `CheckCircle2` | Hộp thoại xác nhận, gọi `PATCH /api/admin/shops/:id/review` (`APPROVED`) | Hiện khi `PENDING_APPROVAL`/`SUSPENDED`; `disabled` + loading | `ADMIN` |
| Từ chối hồ sơ (`REJECTED`) | `XCircle` | Modal bắt buộc nhập lý do từ chối, gọi `PATCH /api/admin/shops/:id/review` (`REJECTED`) | Hiện khi `PENDING_APPROVAL`; `disabled` + loading | `ADMIN` |
| Tạm khóa cửa hàng (`SUSPENDED`) | `Ban` | Modal bắt buộc nhập lý do vi phạm, gọi `PATCH /api/admin/shops/:id/review` (`SUSPENDED`) | Hiện khi `APPROVED`; `disabled` + loading | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo xem hồ sơ xác minh & sidebar mobile | `slide-panel` |
| Hộp thoại duyệt/từ chối/tạm khóa | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 5 dòng cửa hàng nền `surface`.
- **Rỗng:** Hiển thị icon `Store` (24px), câu *"Không có cửa hàng nào trong trạng thái này."* và nút `Xem tất cả cửa hàng`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Lý do từ chối (`REJECTED`) hoặc khóa (`SUSPENDED`) | Bắt buộc, `10`–`500` ký tự | *"Vui lòng nhập rõ lý do (tối thiểu 10 ký tự) để gửi thông báo cho chủ cửa hàng."* |
| Chuyển bước `ShopApprovalStatus` không hợp lệ | BE trả `409` | Hiển thị lỗi trạng thái mới nhất từ BE |

## Responsive

- **320px / 375px:** Danh sách thẻ shop 1 cột, ngăn kéo hồ sơ xác minh mở toàn chiều ngang, nút bấm cao `>= 44px`.
- **768px / 1280px:** Sidebar trái `248px`, bảng đầy đủ cột + ngăn kéo phải xem giấy tờ xác minh.

## Tiêu chí nghiệm thu

- [ ] `ADMIN` xem được tài liệu xác minh qua Signed URL và duyệt cửa hàng từ `PENDING_APPROVAL → APPROVED`, kích hoạt vai trò `SELLER` cho chủ shop và tạo thông báo `SHOP_APPROVAL_UPDATED` (`US-07`).
- [ ] `ADMIN` tạm khóa cửa hàng sang `SUSPENDED` làm toàn bộ sản phẩm của shop ẩn khỏi sàn và chặn đơn mới, trong khi đơn cũ vẫn xử lý bình thường (`US-07`).
