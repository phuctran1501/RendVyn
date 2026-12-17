---
status: approved
updated: 2026-12-17
route: "/403"
roles: ["GUEST", "CUSTOMER", "SELLER", "ADMIN"]
stories: ["US-05", "US-06", "US-07", "US-08", "US-15", "US-16", "US-17", "US-18", "US-19", "US-21"]
---

# Không đủ quyền truy cập (`/403`)

- **Vị trí file:** `FE_RendVyn/src/app/(public)/403/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Hiển thị thông báo rõ ràng khi người dùng truy cập trang hoặc tài nguyên không thuộc vai trò/quyền sở hữu của mình mà **không tự động đăng xuất** phiên hiện tại.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thẻ thông báo `403` | Hiển thị icon cảnh báo, mã `403`, giải thích ngắn lý do không đủ quyền và lối thoát về đúng vùng làm việc | — | Giữ nguyên token đăng nhập hiện hành |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Về trang chủ | `Home` | Điều hướng về `/` | Không | Công khai |
| Quay lại trang trước | `ArrowLeft` | Gọi `router.back()` hoặc về `/account` nếu có phiên | Không | Công khai |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Xuất hiện thẻ thông báo | `fade` |

## Trạng thái giao diện

- **Đang tải:** Không gọi API, hiển thị tức thì.
- **Rỗng:** Không áp dụng.
- **Lỗi:** Không áp dụng.
- **Không đủ quyền:** Chính là màn hình xử lý trạng thái không đủ quyền (kể cả khi `CUSTOMER` vào `/seller`/`/admin`, hoặc truy cập chi tiết tài nguyên trả `403` từ BE).

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Đã đăng nhập thiếu vai trò hoặc không phải chủ sở hữu | Guard route hoặc API trả `403` | *"Bạn không có quyền truy cập trang hoặc tài nguyên này."* |

## Responsive

- **320px / 375px:** Khung thẻ căn giữa 1 cột, ẩn thanh điều hướng dưới, các nút rộng tối đa `100%` cao `44px`.
- **768px / 1280px:** Thẻ tối đa `480px` căn giữa trên nền `page`.

## Tiêu chí nghiệm thu

- [ ] Tài khoản `CUSTOMER` mở thẳng `/admin` hoặc `/seller` được điều hướng về `/403` và vẫn giữ nguyên phiên đăng nhập `CUSTOMER`.
- [ ] Bấm `Về trang chủ` quay lại `/` bình thường.
