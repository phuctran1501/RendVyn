---
status: approved
updated: 2026-12-17
route: "/account/addresses"
roles: ["CUSTOMER"]
stories: ["US-12"]
---

# Sổ địa chỉ nhận hàng

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/account/addresses/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép khách hàng (`CUSTOMER`) xem, thêm, chỉnh sửa, đặt mặc định và xóa địa chỉ nhận hàng 2 cấp theo chuẩn Việt Nam mới (tỉnh/thành phố và phường/xã; trường quận/huyện tùy chọn) dùng khi checkout.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Danh sách thẻ địa chỉ | Hiển thị tên người nhận, SĐT, địa chỉ đầy đủ, nhãn `Mặc định`, nút sửa/xóa/đặt mặc định | `GET /api/users/me/addresses` | Chỉ thuộc chủ sở hữu |
| Hộp thoại Thêm / Sửa địa chỉ | Form `recipientName`, `phone`, `provinceName`, `wardName`, `districtName?`, `addressLine`, `isDefault` | `POST /api/users/me/addresses`, `PATCH /api/users/me/addresses/:id` | `districtName` không bắt buộc |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Thêm địa chỉ mới | `Plus` | Mở modal tạo mới và gọi `POST /api/users/me/addresses` khi submit | `disabled` + loading khi đang lưu | `CUSTOMER` (chủ sở hữu) |
| Chỉnh sửa | `Pencil` | Mở modal sửa và gọi `PATCH /api/users/me/addresses/:id` | `disabled` + loading khi đang lưu | `CUSTOMER` (chủ sở hữu) |
| Đặt làm mặc định | `CheckCircle2` | Gọi `PATCH /api/users/me/addresses/:id` với `isDefault: true` | `disabled` khi đã là mặc định hoặc đang gửi | `CUSTOMER` (chủ sở hữu) |
| Xóa địa chỉ | `Trash2` | Hộp thoại xác nhận rồi gọi `DELETE /api/users/me/addresses/:id` | `disabled` + loading khi đang xóa | `CUSTOMER` (chủ sở hữu) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Hộp thoại thêm/sửa và hộp thoại xác nhận xóa | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 3 thẻ địa chỉ nền `surface`.
- **Rỗng:** Hiển thị icon `MapPin` (24px), câu *"Bạn chưa lưu địa chỉ nhận hàng nào."* và nút `Thêm địa chỉ đầu tiên`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/account/addresses`; thao tác địa chỉ người khác bị BE trả `403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| `recipientName`, `provinceName`, `wardName`, `addressLine` | Bắt buộc, không toàn khoảng trắng | *"Trường này không được để trống."* |
| `districtName` | Tùy chọn (không bắt buộc theo địa giới mới từ 7/2025) | Cho phép để trống không báo lỗi |
| `phone` | Định dạng SĐT hợp lệ | *"Số điện thoại không đúng định dạng."* |

## Responsive

- **320px / 375px:** Danh sách địa chỉ 1 cột, padding `16px`, hiển thị thanh điều hướng dưới 5 mục.
- **768px / 1280px:** Bố cục 2 cột trong container `1280px` (menu tài khoản trái + lưới thẻ địa chỉ phải).

## Tiêu chí nghiệm thu

- [ ] Tạo địa chỉ chỉ gồm Tỉnh/TP và Phường/Xã (bỏ trống quận/huyện) lưu thành công với mã `201` (`US-12`).
- [ ] Đặt địa chỉ mặc định và xóa địa chỉ (có hộp thoại xác nhận) cập nhật đúng danh sách.
- [ ] Thao tác lên `addressId` của tài khoản khác bị BE từ chối `403`.
