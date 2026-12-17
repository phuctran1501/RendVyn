---
status: approved
updated: 2026-12-17
route: "/admin/reviews"
roles: ["ADMIN"]
stories: ["US-17"]
---

# Kiểm duyệt đánh giá bị báo cáo (`ADMIN`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/reviews/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép quản trị viên xem hàng đợi các đánh giá đang bị báo cáo vi phạm (`ReviewModerationStatus = REPORTED`) từ người dùng đã đăng nhập, xem lý do báo cáo/ảnh đính kèm và quyết định ẩn (`HIDDEN`) hoặc giữ hiển thị (`VISIBLE`).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Danh sách đánh giá `REPORTED` | Hiển thị sản phẩm, người đánh giá, số sao, nội dung, ảnh đính kèm, lý do & người báo cáo, `ReviewModerationStatus` | `GET /api/admin/reviews/reported` | Đồng bộ với badge đếm ở Sidebar |
| Hành động kiểm duyệt | Ẩn đánh giá vi phạm (`HIDDEN`) hoặc giữ hiển thị (`VISIBLE`) | `PATCH /api/admin/reviews/:id/moderate` | Có thể mở lại `VISIBLE` sau nếu cần |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Ẩn đánh giá (`HIDDEN`) | `EyeOff` | Hộp thoại xác nhận kèm ghi chú xử lý, gọi `PATCH /api/admin/reviews/:id/moderate` (`HIDDEN`) | `disabled` + loading khi gửi | `ADMIN` |
| Giữ hiển thị (`VISIBLE`) | `Check` | Hộp thoại xác nhận, gọi `PATCH /api/admin/reviews/:id/moderate` (`VISIBLE`) | `disabled` + loading khi gửi | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Hộp thoại xác nhận kiểm duyệt | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 4 thẻ đánh giá bị báo cáo nền `surface`.
- **Rỗng:** Hiển thị icon `MessageSquareCheck` (24px), câu *"Hiện không có đánh giá nào bị báo cáo cần xử lý."* và nút `Về bảng điều khiển` tới `/admin`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Quyết định kiểm duyệt | Chỉ nhận `VISIBLE` hoặc `HIDDEN` | Toast xác nhận đã cập nhật và giảm badge đếm `REPORTED` |

## Responsive

- **320px / 375px:** Thẻ đánh giá xếp 1 cột, ảnh thu gọn gọn gàng, nút thao tác rộng bằng nhau cao `>= 44px`.
- **768px / 1280px:** Sidebar trái `248px`, bảng/thẻ kiểm duyệt đầy đủ thông tin.

## Tiêu chí nghiệm thu

- [ ] Khi một người dùng đã đăng nhập báo cáo đánh giá ở `/products/[slug]`, đánh giá xuất hiện ở `/admin/reviews` với trạng thái `REPORTED` (`US-17`).
- [ ] `ADMIN` chuyển sang `HIDDEN` làm đánh giá biến mất khỏi `/products/[slug]` (`US-17`).
