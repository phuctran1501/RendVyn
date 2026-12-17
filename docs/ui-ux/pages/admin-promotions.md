---
status: approved
updated: 2026-12-17
route: "/admin/promotions"
roles: ["ADMIN"]
stories: ["US-16"]
---

# Quản lý khuyến mãi toàn nền tảng (`PLATFORM`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/promotions/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép quản trị viên tạo, chỉnh sửa và bật/tắt các chương trình mã giảm giá phạm vi `PLATFORM` áp dụng toàn nền tảng (giảm cố định hoặc theo phần trăm, thời hạn, đơn tối thiểu, giới hạn lượt dùng).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bảng chương trình khuyến mãi `PLATFORM` | Mã code, loại giảm (`DiscountType`), giá trị, đơn tối thiểu, lượt đã dùng / giới hạn, hiệu lực (`UTC+7`), trạng thái bật/tắt | `GET /api/admin/promotions` | Phân trang `data.items` |
| Hộp thoại Tạo / Sửa mã `PLATFORM` | Nhập thông số mã phạm vi `PLATFORM`, bật/tắt hiệu lực | `POST /api/admin/promotions`, `PATCH /api/admin/promotions/:id` | Không có Flash Sale hay nhiều tầng |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Tạo mã `PLATFORM` mới | `Plus` | Mở modal nhập liệu, gọi `POST /api/admin/promotions` | `disabled` + loading khi gửi | `ADMIN` |
| Chỉnh sửa / Bật-tắt | `Pencil` | Mở modal cập nhật qua `PATCH /api/admin/promotions/:id` | `disabled` + loading khi gửi | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Hộp thoại tạo/sửa khuyến mãi | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 4 dòng khuyến mãi nền `surface`.
- **Rỗng:** Hiển thị icon `Ticket` (24px), câu *"Chưa có chương trình giảm giá toàn nền tảng nào."* và nút `Tạo mã PLATFORM đầu tiên`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| `code` | `4`–`30` ký tự viết liền, trùng trả `409` | *"Mã khuyến mãi gồm 4–30 ký tự và không được trùng."* |
| `discountValue` | `> 0`; `PERCENTAGE` trong `1`–`100` | *"Giá trị giảm không hợp lệ."* |
| Thời gian hiệu lực | `startAt < endAt` | *"Ngày kết thúc phải sau ngày bắt đầu."* |

## Responsive

- **320px / 375px:** Chuyển thành thẻ khuyến mãi 1 cột hoặc bảng cuộn ngang riêng, modal 1 cột.
- **768px / 1280px:** Sidebar trái `248px`, bảng đầy đủ cột.

## Tiêu chí nghiệm thu

- [ ] `ADMIN` tạo mã `PLATFORM` thành công (`201`) và khách hàng áp dụng được tối đa 1 mã `PLATFORM` kèm 1 mã `SHOP`/cửa hàng tại `/checkout` (`US-12`, `US-16`).
- [ ] `SELLER` hoặc `CUSTOMER` không thể truy cập `/admin/promotions` (`403`).
