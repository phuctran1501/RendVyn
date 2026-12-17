---
status: approved
updated: 2026-12-17
route: "/shops/[slug]"
roles: ["GUEST", "CUSTOMER", "SELLER", "ADMIN"]
stories: ["US-07", "US-09"]
---

# Trang cửa hàng công khai

- **Vị trí file:** `FE_RendVyn/src/app/(public)/shops/[slug]/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Hiển thị hồ sơ công khai của một cửa hàng đang hoạt động (`APPROVED`) gồm logo, ảnh bìa, mô tả, thông tin liên hệ công khai và toàn bộ sản phẩm `ACTIVE` của cửa hàng đó.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Banner thông tin cửa hàng | Hiển thị logo, ảnh bìa, tên cửa hàng, mô tả, điểm đánh giá trung bình | `GET /api/shops/:slug` | Chỉ hiển thị cửa hàng `APPROVED` |
| Bộ lọc & lưới sản phẩm của shop | Tìm kiếm, sắp xếp, phân trang sản phẩm thuộc shop đó | `GET /api/products?shopSlug=:slug` | Dùng lại lưới thẻ sản phẩm chuẩn |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Lọc / sắp xếp sản phẩm trong shop | `SlidersHorizontal` | Gọi lại `GET /api/products?shopSlug=...` | `disabled` khi đang fetch | Công khai (`GUEST`+) |
| Sao chép liên kết cửa hàng | `Share2` | Copy URL hiện tại và hiện toast *"Đã sao chép liên kết cửa hàng"* | Không | Công khai (`GUEST`+) |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Thẻ sản phẩm khi hover | `lift` |
| Dropdown sắp xếp | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton banner cửa hàng + lưới 8 thẻ sản phẩm trên nền `surface`.
- **Rỗng:** Nếu shop `APPROVED` chưa có sản phẩm nào `ACTIVE`, hiển thị *"Cửa hàng hiện chưa có sản phẩm nào đang mở bán."* kèm nút `Xem sản phẩm khác trên sàn` về `/products`.
- **Lỗi:** Nếu shop không tồn tại, đang `PENDING_APPROVAL` hoặc đã `SUSPENDED` (`404`), hiển thị *"Cửa hàng không tồn tại hoặc đã tạm ngưng hoạt động."* kèm nút `Về trang chủ`.
- **Không đủ quyền:** Không áp dụng (trang công khai).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Truy cập shop bị `SUSPENDED` | `ShopApprovalStatus !== APPROVED` | BE trả `404`, FE hiển thị trạng thái không khả dụng |

## Responsive

- **320px / 375px:** Banner xếp dọc logo trên/mô tả dưới, lưới sản phẩm 2 cột (hoặc 1 cột ở `320px` nếu vỡ), có thanh điều hướng dưới.
- **768px (`md`):** Lưới 3 cột.
- **1280px (`xl`):** Container `1280px`, lưới 4 cột.

## Tiêu chí nghiệm thu

- [ ] Truy cập `/shops/<slug>` của cửa hàng `APPROVED` hiển thị đúng thông tin shop và sản phẩm `ACTIVE` của shop đó.
- [ ] Cửa hàng bị `ADMIN` khóa `SUSPENDED` không thể xem công khai và sản phẩm bị ẩn (`404`).
- [ ] Responsive `320px`, `375px`, `768px`, `1280px` không tràn ngang.
