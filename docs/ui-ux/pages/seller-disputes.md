---
status: approved
updated: 2026-12-17
route: "/seller/disputes"
roles: ["SELLER"]
stories: ["US-18"]
---

# Danh sách tranh chấp của cửa hàng (`SELLER`)

- **Vị trí file:** `FE_RendVyn/src/app/(seller)/seller/disputes/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Giúp nhà bán hàng theo dõi các hồ sơ khiếu nại/tranh chấp liên quan tới đơn hàng của cửa hàng theo `DisputeStatus` (`OPEN`, `UNDER_REVIEW`, `RESOLVED`, `CLOSED`) để kịp thời phản hồi và cung cấp bằng chứng.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bộ lọc theo `DisputeStatus` | Lọc hồ sơ đang mở, đang xem xét, đã giải quyết, đã đóng | `GET /api/disputes/me` | Chỉ trả tranh chấp gắn với shop của `SELLER` |
| Bảng hồ sơ tranh chấp | Mã hồ sơ, đơn hàng, khách hàng, lý do tóm tắt, huy hiệu `DisputeStatus`, ngày cập nhật (`UTC+7`) | `GET /api/disputes/me` | Khung cuộn ngang riêng trên mobile |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Xem chi tiết & Giải trình | `Eye` | Điều hướng tới `/seller/disputes/[id]` | Không | `SELLER` (bên liên quan) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Chuyển bộ lọc | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 4 dòng tranh chấp nền `surface`.
- **Rỗng:** Hiển thị icon `ShieldCheck` (24px), câu *"Cửa hàng hiện chưa có hồ sơ tranh chấp nào."* và nút `Xem yêu cầu trả hàng` tới `/seller/returns`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `SELLER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Bộ lọc trạng thái | Đúng giá trị enum `DisputeStatus` | Chỉ gửi giá trị hợp lệ |

## Responsive

- **320px / 375px:** Hiển thị danh sách thẻ 1 cột hoặc bảng có khung cuộn ngang riêng.
- **768px / 1280px:** Sidebar trái `248px`, bảng đầy đủ cột.

## Tiêu chí nghiệm thu

- [ ] Khi `CUSTOMER` mở tranh chấp mới cho đơn của shop, hồ sơ xuất hiện tại `/seller/disputes` với trạng thái `OPEN` (`US-18`).
- [ ] Bấm vào hồ sơ mở đúng `/seller/disputes/[id]`.
