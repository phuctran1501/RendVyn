---
status: approved
updated: 2026-12-17
route: "/account/disputes"
roles: ["CUSTOMER"]
stories: ["US-18"]
---

# Danh sách tranh chấp của tôi

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/account/disputes/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Giúp khách hàng theo dõi toàn bộ hồ sơ khiếu nại/tranh chấp với nhà bán hàng theo `DisputeStatus` (`OPEN`, `UNDER_REVIEW`, `RESOLVED`, `CLOSED`) và mở chi tiết để cung cấp thêm bằng chứng.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bộ lọc theo `DisputeStatus` | Lọc tất cả hoặc từng trạng thái tranh chấp | `GET /api/disputes/me` | Phân trang chuẩn `data.items` |
| Danh sách hồ sơ tranh chấp | Hiển thị mã tranh chấp, mã đơn/yêu cầu trả hàng, cửa hàng liên quan, huy hiệu `DisputeStatus`, ngày cập nhật (`UTC+7`) | `GET /api/disputes/me` | Huy hiệu khớp mục 3 `DESIGN_SYSTEM.md` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Xem chi tiết hồ sơ | `Eye` | Điều hướng tới `/account/disputes/[id]` | Không | `CUSTOMER` (bên liên quan) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Chuyển bộ lọc trạng thái | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 4 thẻ hồ sơ tranh chấp nền `surface`.
- **Rỗng:** Hiển thị icon `ShieldAlert` (24px), câu *"Bạn chưa có hồ sơ khiếu nại/tranh chấp nào."* và nút `Xem yêu cầu trả hàng` dẫn tới `/account/returns`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/account/disputes`; thiếu quyền `CUSTOMER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Bộ lọc trạng thái không hợp lệ | Kiểm tra theo enum `DisputeStatus` | Gửi đúng giá trị enum hợp lệ |

## Responsive

- **320px / 375px:** Danh sách 1 cột thẻ, padding `16px`, hiển thị thanh điều hướng dưới.
- **768px / 1280px:** Sidebar tài khoản trái + bảng danh sách (khung cuộn ngang riêng nếu cần) trong container `1280px`.

## Tiêu chí nghiệm thu

- [ ] Mở `/account/disputes` thấy đúng các tranh chấp do chính khách hàng mở và trạng thái mới nhất từ `ADMIN` (`US-18`).
- [ ] Bấm `Xem chi tiết hồ sơ` chuyển tới đúng `/account/disputes/[id]`.
