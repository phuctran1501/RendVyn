---
status: approved
updated: 2026-12-17
route: "/seller/shop"
roles: ["SELLER"]
stories: ["US-07"]
---

# Hồ sơ cửa hàng (`SELLER`)

- **Vị trí file:** `FE_RendVyn/src/app/(seller)/seller/shop/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép nhà bán hàng (`SELLER`) quản lý thông tin hiển thị công khai của cửa hàng (`tên`, `mô tả`, `logo`, `ảnh bìa`, `SĐT`, `địa chỉ kho`) và xem trạng thái hoạt động hiện tại (`APPROVED` hoặc `SUSPENDED`). *(Việc theo dõi chờ duyệt `PENDING_APPROVAL` và nộp lại sau `REJECTED` thực hiện tại `/account/become-seller`.)*

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thẻ trạng thái cửa hàng & liên kết công khai | Hiển thị `ShopApprovalStatus` (`APPROVED`/`SUSPENDED`), lý do nếu tạm khóa, link xem `/shops/[slug]` | `GET /api/shops/me` | Tách rõ không còn luồng chưa duyệt ở đây |
| Form cập nhật hồ sơ cửa hàng | Sửa tên, mô tả, SĐT liên hệ, địa chỉ kho, tải logo & ảnh bìa công khai | `GET /api/shops/me`, `PATCH /api/shops/me`, `POST /api/storage/public-images` | Chỉ dùng `public-images` cho logo/ảnh bìa (`<= 5 MB`) |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Lưu thay đổi cửa hàng | `Save` | Gọi `PATCH /api/shops/me` cập nhật hồ sơ | `disabled` + loading khi gửi hoặc shop đang `SUSPENDED` | `SELLER` (chủ sở hữu shop) |
| Tải logo / ảnh bìa | `Upload` | Tải ảnh qua `POST /api/storage/public-images` | `disabled` + loading khi upload | `SELLER` (chủ sở hữu shop) |
| Xem trang công khai | `ExternalLink` | Mở `/shops/[slug]` ở tab mới | `disabled` nếu shop đang `SUSPENDED` | `SELLER` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Cập nhật trạng thái form | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton thông tin shop và các ô nhập trên nền `surface`.
- **Rỗng:** Không áp dụng (tài khoản `SELLER` luôn đã có bản ghi `Shop`).
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu vai trò `SELLER` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| `shopName` | `3`–`100` ký tự, trùng trả `409` | *"Tên cửa hàng cần từ 3 đến 100 ký tự."* |
| Logo / ảnh bìa | `JPEG`/`PNG`/`WebP`, `<= 5 MB` | Lỗi `400`/`413` nếu vượt chuẩn |
| Khi shop đang `SUSPENDED` | `ShopApprovalStatus === SUSPENDED` | Hiện banner `danger` nêu lý do khóa và khóa nút chỉnh sửa thông tin công khai |

## Responsive

- **320px / 375px:** Form 1 cột xếp dọc, nút lưu rộng 100% cao `>= 44px`, sidebar dạng drawer.
- **768px / 1280px:** Sidebar trái `248px`, form tối đa `720px` gọn gàng.

## Tiêu chí nghiệm thu

- [ ] `SELLER` cập nhật mô tả và logo cửa hàng lưu thành công (`200`) và phản ánh trên `/shops/[slug]`.
- [ ] Khi shop bị `ADMIN` khóa `SUSPENDED`, hiển thị đúng trạng thái `SUSPENDED` và vô hiệu hóa lưu hồ sơ mới.
