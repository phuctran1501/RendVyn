---
status: approved
updated: 2026-12-17
route: "/admin/products"
roles: ["ADMIN"]
stories: ["US-08"]
---

# Kiểm duyệt sản phẩm và mô hình 3D (`ADMIN`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/products/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép quản trị viên kiểm duyệt các sản phẩm mới hoặc sản phẩm vừa sửa hình ảnh/mô hình 3D/kích thước (`PENDING_REVIEW`), đối chiếu kích thước khai báo với kích thước khối bao (bounding box) của mô hình 3D (`BR-CATALOG-02`), và duyệt sang `ACTIVE` hoặc từ chối (`REJECTED` kèm lý do).

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Bộ lọc theo `ProductStatus` & Tìm kiếm | Mặc định ưu tiên tab `PENDING_REVIEW`, lọc theo shop/danh mục | `GET /api/admin/products` | Phân trang `data.items` |
| Ngăn kéo xem chi tiết kiểm duyệt | Xem ảnh sản phẩm, xem thử file 3D, đối chiếu kích thước khai báo (`cm`) và bounding box 3D, danh sách biến thể | `GET /api/admin/products/:id` | Phát hiện sai lệch kích thước mô hình 3D |
| Thao tác kiểm duyệt | Duyệt `ACTIVE` hoặc từ chối `REJECTED` kèm lý do (tạo `PRODUCT_APPROVAL_UPDATED` cho `SELLER`) | `PATCH /api/admin/products/:id/review` | Bắt buộc nhập lý do khi từ chối |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Xem chi tiết kiểm duyệt | `Eye` | Mở ngăn kéo gọi `GET /api/admin/products/:id` kiểm tra ảnh/3D/kích thước | `disabled` khi đang tải | `ADMIN` |
| Duyệt sản phẩm (`ACTIVE`) | `CheckCircle2` | Hộp thoại xác nhận, gọi `PATCH /api/admin/products/:id/review` (`ACTIVE`) | Hiện khi `PENDING_REVIEW`; `disabled` + loading | `ADMIN` |
| Từ chối sản phẩm (`REJECTED`) | `XCircle` | Modal bắt buộc nhập lý do (sai kích thước 3D, ảnh mờ...), gọi `PATCH /api/admin/products/:id/review` (`REJECTED`) | Hiện khi `PENDING_REVIEW`; `disabled` + loading | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo chi tiết kiểm duyệt & sidebar mobile | `slide-panel` |
| Hộp thoại xác nhận duyệt / từ chối | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton bảng 6 dòng sản phẩm chờ duyệt nền `surface`.
- **Rỗng:** Hiển thị icon `PackageCheck` (24px), câu *"Hiện không có sản phẩm nào đang chờ kiểm duyệt."* và nút `Xem tất cả sản phẩm`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Thiếu `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Lý do từ chối `REJECTED` | Bắt buộc, `10`–`500` ký tự | *"Vui lòng nhập lý do từ chối để nhà bán hàng chỉnh sửa."* |
| Chênh lệch kích thước 3D vs thông số thực | Hiển thị cảnh báo nếu sai số vượt ngưỡng | Giúp `ADMIN` quyết định duyệt hay yêu cầu chỉnh sửa (`BR-CATALOG-02`) |

## Responsive

- **320px / 375px:** Thẻ sản phẩm 1 cột, ngăn kéo kiểm duyệt mở toàn chiều rộng màn hình.
- **768px / 1280px:** Sidebar trái `248px`, bảng sản phẩm + ngăn kéo phải đối chiếu thông số 3D rõ ràng.

## Tiêu chí nghiệm thu

- [ ] `ADMIN` xem chi tiết sản phẩm `PENDING_REVIEW` qua `GET /api/admin/products/:id` và duyệt sang `ACTIVE` làm sản phẩm hiển thị công khai trên `/products` và gửi thông báo `PRODUCT_APPROVAL_UPDATED` cho `SELLER` (`US-08`).
- [ ] Từ chối sang `REJECTED` bắt buộc có lý do và gửi thông báo về `SELLER`.
