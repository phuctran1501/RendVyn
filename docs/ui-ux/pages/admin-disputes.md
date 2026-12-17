---
status: approved
updated: 2026-12-17
route: "/admin/disputes"
roles: ["ADMIN"]
stories: ["US-18"]
---

# Danh sách tranh chấp toàn nền tảng (`ADMIN`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/disputes/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép quản trị viên xem, lọc và phân loại toàn bộ hồ sơ tranh chấp giữa khách hàng và nhà bán hàng theo `DisputeStatus` (`OPEN`, `UNDER_REVIEW`, `RESOLVED`, `CLOSED`) để tiếp nhận và phân xử kịp thời.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bộ lọc theo `DisputeStatus` & Tìm kiếm | Lọc ưu tiên `OPEN` và `UNDER_REVIEW`, tìm theo mã đơn/shop/khách hàng | `GET /api/admin/disputes` | Phân trang `data.items` |
| Bảng hồ sơ tranh chấp | Mã hồ sơ, khách hàng, cửa hàng, đơn hàng, giá trị tranh chấp `VND`, huy hiệu `DisputeStatus`, ngày mở (`UTC+7`) | `GET /api/admin/disputes` | Khung cuộn ngang riêng |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Tiếp nhận / Xem chi tiết | `Eye` | Điều hướng tới `/admin/disputes/[id]` | Không | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Chuyển bộ lọc | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 5 dòng tranh chấp nền `surface`.
- **Rỗng:** Hiển thị icon `Scale` (24px), câu *"Hiện chưa có hồ sơ tranh chấp nào ở trạng thái này."* và nút `Xem tất cả hồ sơ`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Bộ lọc trạng thái | Đúng giá trị enum `DisputeStatus` | Gửi đúng giá trị enum hợp lệ |

## Responsive

- **320px / 375px:** Thẻ hồ sơ 1 cột (hoặc bảng cuộn ngang riêng), bộ lọc xếp dọc.
- **768px / 1280px:** Sidebar trái `248px`, bảng đầy đủ cột.

## Tiêu chí nghiệm thu

- [ ] Hồ sơ tranh chấp mới mở bởi `CUSTOMER` hiển thị ngay ở `/admin/disputes` với trạng thái `OPEN` (`US-18`).
- [ ] Bấm vào hồ sơ mở đúng `/admin/disputes/[id]`.
