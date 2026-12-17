---
status: approved
updated: 2026-12-17
route: "/sample-rooms"
roles: ["GUEST", "CUSTOMER", "SELLER", "ADMIN"]
stories: ["US-09"]
---

# Không gian 3D mẫu công khai (`P1`)

- **Vị trí file:** `FE_RendVyn/src/app/(public)/sample-rooms/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cho phép khách vãng lai (`GUEST`) và người dùng trải nghiệm miễn phí các căn phòng 3D mẫu công khai do `ADMIN` tạo, xem danh sách sản phẩm thật gắn trong phòng mẫu và mở chi tiết sản phẩm để mua sắm. *(Triển khai ở Giai đoạn 2 `P1`; renderer 3D chi tiết sẽ cập nhật sau khi chốt ADR thư viện 3D trong `STACK.md`.)*

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Danh sách thẻ phòng 3D mẫu | Chọn phòng mẫu theo phong cách (tối giản, hiện đại...) | `GET /api/sample-rooms` | Chỉ hiển thị phòng mẫu công khai |
| Khung xem cảnh 3D tương tác *(chờ ADR 3D)* | Xoay, thu phóng cảnh 3D mẫu, nhấn vào đồ nội thất trong phòng | `GET /api/sample-rooms` | Có khung ảnh tĩnh dự phòng nếu WebGL lỗi |
| Bảng nổi danh sách sản phẩm trong phòng | Hiển thị giá `VND`, kích thước, tổng chi phí ước tính và link từng sản phẩm | `GET /api/sample-rooms` | Dùng kính mờ đọc được `>= 4.5:1` trên cảnh 3D |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Quay lại | `ArrowLeft` | Quay về trang trước hoặc `/` (luôn hiện trên mobile khi ẩn thanh dưới) | Không | Công khai (`GUEST`+) |
| Chọn phòng mẫu khác | `Layers` | Đổi cảnh 3D và danh sách nội thất tương ứng | `disabled` khi đang nạp | Công khai (`GUEST`+) |
| Xem chi tiết sản phẩm | `ExternalLink` | Mở `/products/[slug]` của món đồ chọn trong phòng mẫu | Không | Công khai (`GUEST`+) |
| Tạo phòng riêng của tôi | `Plus` | Dẫn tới `/rooms/new` (hoặc `/login?redirect=/rooms/new` nếu là `GUEST`) | Không | `GUEST`+ |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Bảng danh sách nội thất trên mobile | `slide-panel` |
| Chuyển đổi giữa các phòng mẫu | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton toàn khung 3D nền `surface` và bảng danh sách bên phải.
- **Rỗng:** Khi chưa có phòng mẫu công khai nào, hiển thị *"Hiện chưa có không gian 3D mẫu công khai."* kèm nút `Khám phá sản phẩm ngay` về `/products`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Không áp dụng (trang công khai).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Thiết bị không hỗ trợ WebGL / lỗi tải model `.glb` | Renderer trả lỗi tải | Hiện ảnh chụp phòng tĩnh kèm thông báo *"Không thể tải cảnh 3D, bạn vẫn có thể xem danh sách sản phẩm bên cạnh."* |

## Responsive

- **320px / 375px:** Tràn màn hình; bảng danh sách sản phẩm chuyển thành **bảng kéo từ dưới lên (`slide-panel`)**; **ẩn thanh điều hướng dưới** và luôn hiển thị nút `Quay lại` ở góc trên.
- **768px / 1280px:** Cảnh 3D tràn khung kết hợp bảng nổi bên phải trên nền kính mờ đạt tương phản `>= 4.5:1`.

## Tiêu chí nghiệm thu

- [ ] `GUEST` chưa đăng nhập mở `/sample-rooms` xem được danh sách và cảnh phòng 3D mẫu công khai (`US-09` kịch bản `P1`).
- [ ] Nhấn vào sản phẩm trong bảng điều hướng tới đúng `/products/[slug]`.
- [ ] Trên màn hình `375px`, thanh điều hướng dưới được ẩn đi và nút quay lại luôn nhìn thấy được.
