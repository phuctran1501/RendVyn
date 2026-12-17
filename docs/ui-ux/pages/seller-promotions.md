---
status: approved
updated: 2026-12-17
route: "/seller/promotions"
roles: ["SELLER"]
stories: ["US-16"]
---

# Quản lý mã giảm giá cửa hàng (`SHOP`)

- **Vị trí file:** `FE_RendVyn/src/app/(seller)/seller/promotions/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép nhà bán hàng tạo và quản lý các mã giảm giá phạm vi `SHOP` cho cửa hàng mình (`FIXED_AMOUNT` hoặc `PERCENTAGE`, thời hạn, đơn tối thiểu, giới hạn lượt dùng). *(Chuyển chế độ **chỉ xem** khi cửa hàng bị `SUSPENDED`.)*

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bảng danh sách mã giảm giá `SHOP` | Mã code, loại giảm (`DiscountType`), giá trị, đơn tối thiểu, lượt đã dùng / giới hạn, hạn dùng (`UTC+7`), trạng thái bật/tắt | `GET /api/seller/promotions` | Chỉ hiển thị mã của shop mình |
| Hộp thoại Tạo / Sửa mã giảm giá | Nhập thông tin mã (tự cố định phạm vi `SHOP`), bật/tắt mã | `POST /api/seller/promotions`, `PATCH /api/seller/promotions/:id` | Khóa tạo/bật mới khi shop `SUSPENDED` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Tạo mã giảm giá `SHOP` | `Plus` | Mở modal tạo mới, gọi `POST /api/seller/promotions` | `disabled` nếu shop `SUSPENDED` hoặc đang gửi | `SELLER` (shop `APPROVED`) |
| Chỉnh sửa / Bật-tắt mã | `Pencil` | Mở modal sửa hoặc đổi trạng thái hoạt động qua `PATCH /api/seller/promotions/:id` | `disabled` nếu shop `SUSPENDED` hoặc đang gửi | `SELLER` (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Hộp thoại tạo/sửa mã giảm giá | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 4 dòng mã giảm giá nền `surface`.
- **Rỗng:** Hiển thị icon `Ticket` (24px), câu *"Cửa hàng chưa có mã giảm giá nào."* và nút `Tạo mã giảm giá đầu tiên`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `SELLER` chuyển `/403`; cố gửi phạm vi `PLATFORM` bị BE chặn `403` (`US-16`).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| `code` | `4`–`30` ký tự chữ hoa/số, trùng trả `409` | *"Mã giảm giá gồm 4–30 ký tự viết liền."* |
| `discountValue` | `> 0`; nếu `PERCENTAGE` thì `1`–`100` | *"Phần trăm giảm phải từ 1% đến 100%."* |
| Thời hạn hiệu lực | `startAt < endAt` | *"Thời gian kết thúc phải sau thời gian bắt đầu."* |
| `minOrderAmount`, `usageLimit` | Số nguyên `>= 0` (`usageLimit > 0` nếu giới hạn) | *"Giá trị tối thiểu không âm và lượt dùng phải hợp lệ."* |

## Responsive

- **320px / 375px:** Chuyển thành danh sách thẻ mã giảm giá (hoặc bảng cuộn ngang riêng), form modal 1 cột.
- **768px / 1280px:** Sidebar trái `248px`, bảng đầy đủ cột.

## Tiêu chí nghiệm thu

- [ ] `SELLER` có shop `APPROVED` tạo mã phạm vi `SHOP` thành công với mã `201` (`US-16`).
- [ ] Cố gửi yêu cầu tạo mã phạm vi `PLATFORM` hoặc cho shop khác bị BE từ chối `403` (`US-16`).
- [ ] Khi shop bị `SUSPENDED`, nút tạo/sửa/bật mã bị khóa (`chỉ xem`).
