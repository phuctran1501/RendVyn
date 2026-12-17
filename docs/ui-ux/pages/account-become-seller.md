---
status: approved
updated: 2026-12-17
route: "/account/become-seller"
roles: ["CUSTOMER"]
stories: ["US-07"]
---

# Đăng ký mở cửa hàng

- **Vị trí file:** `FE_RendVyn/src/app/(customer)/account/become-seller/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép tài khoản `CUSTOMER` nộp hồ sơ đăng ký mở cửa hàng kèm giấy tờ xác minh riêng tư (`PrivateFile`), theo dõi trạng thái xét duyệt (`PENDING_APPROVAL`, `REJECTED`, `APPROVED`, `SUSPENDED`) và chỉnh sửa/nộp lại hồ sơ ngay tại đây khi bị từ chối (`REJECTED`).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thẻ trạng thái hồ sơ hiện tại | Nếu đã từng nộp hồ sơ, hiển thị tên shop, huy hiệu `ShopApprovalStatus` và lý do từ chối nếu `REJECTED` | `GET /api/shops/me` | Nằm trong `(customer)` vì chưa có vai trò `SELLER` khi chờ duyệt |
| Form đăng ký / nộp lại hồ sơ shop | Nhập tên shop, mô tả, SĐT liên hệ, địa chỉ kho lấy hàng, logo/ảnh bìa công khai, giấy tờ xác minh (`PrivateFile`) | `POST /api/shops/apply`, `PATCH /api/shops/me`, `POST /api/storage/public-images`, `POST /api/storage/private-files` | Tài liệu xác minh bắt buộc dùng `private-files` |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Tải giấy tờ xác minh (`PrivateFile`) | `FileCheck` | Upload file xác minh riêng tư lấy `verificationFileIds` | `disabled` + loading khi upload | `CUSTOMER` |
| Gửi hồ sơ mở cửa hàng | `Store` | Hộp thoại xác nhận rồi gọi `POST /api/shops/apply` (lần đầu) | `disabled` + loading khi gửi | `CUSTOMER` |
| Nộp lại hồ sơ (khi `REJECTED`) | `RefreshCw` | Gọi `PATCH /api/shops/me` đưa trạng thái về `PENDING_APPROVAL` | Chỉ hiện khi `REJECTED`; `disabled` + loading khi gửi | `CUSTOMER` (chủ sở hữu shop) |
| Đi tới Kênh nhà bán hàng | `ArrowRight` | Điều hướng sang `/seller` sau khi có vai trò `SELLER` (`APPROVED`) | Chỉ hiện khi đã `APPROVED` | `CUSTOMER` kiêm `SELLER` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Hộp thoại xác nhận gửi hồ sơ / chuyển trạng thái | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton thẻ trạng thái và form đăng ký nền `surface`.
- **Rỗng:** Khi `GET /api/shops/me` báo chưa có cửa hàng, hiển thị hướng dẫn 3 bước ngắn và form đăng ký mở shop.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/account/become-seller`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Tên cửa hàng (`shopName`) | `3`–`100` ký tự, trùng tên/slug trả `409` | *"Tên cửa hàng cần từ 3 đến 100 ký tự."* |
| Hồ sơ xác minh (`PrivateFile`) | Bắt buộc ít nhất 1 file (ảnh/PDF xác minh) | *"Vui lòng tải lên ít nhất 1 tài liệu xác minh."* |
| Gửi lại khi đang `PENDING_APPROVAL` | BE trả `409` | Khóa form chỉnh sửa khi hồ sơ đang chờ `ADMIN` duyệt |

## Responsive

- **320px / 375px:** Form 1 cột xếp dọc, nút rộng 100% cao `>= 44px`, hiển thị thanh điều hướng dưới.
- **768px / 1280px:** Bố cục căn trong container `1280px` (sidebar tài khoản trái + form phải).

## Tiêu chí nghiệm thu

- [ ] `CUSTOMER` gửi hồ sơ hợp lệ (kèm `PrivateFile`) tạo cửa hàng ở trạng thái `PENDING_APPROVAL` (`US-07`).
- [ ] Khi bị `ADMIN` từ chối `REJECTED`, khách hàng xem được lý do và nộp lại hồ sơ ngay tại `/account/become-seller` bằng `PATCH /api/shops/me` mà không bị `403`.
- [ ] Sau khi `ADMIN` duyệt `APPROVED`, tài khoản giữ đồng thời `CUSTOMER` và `SELLER`, truy cập được `/seller`.
