---
status: approved
updated: 2026-12-17
route: "/admin"
roles: ["ADMIN"]
stories: ["US-08", "US-17", "US-19"]
---

# Tổng quan nền tảng và badge kiểm duyệt (`ADMIN`)

- **Vị trí file:** `FE_RendVyn/src/app/(admin)/admin/page.tsx`
- **Ảnh thiết kế:** không có

## Mục đích

Cung cấp cho quản trị viên (`ADMIN`) số liệu tổng quan toàn nền tảng (người dùng, cửa hàng, sản phẩm, đơn hàng, GMV) kèm **badge đếm trực tiếp** cho các hàng đợi tần suất cao (sản phẩm `PENDING_REVIEW`, đánh giá `REPORTED`, shop chờ duyệt, tranh chấp mở) theo `BR-NOTIF-02`.

## Thành phần và chức năng

| Thành phần | Chức năng | API | Ghi chú |
| --- | --- | --- | --- |
| Thẻ chỉ số nền tảng & GMV | Tổng người dùng, tổng cửa hàng `APPROVED`, tổng sản phẩm `ACTIVE`, tổng đơn hàng, GMV (`VND`) | `GET /api/admin/reports/overview` | Lọc theo khoảng ngày |
| Badge đếm kiểm duyệt trên Dashboard & Sidebar | Hiển thị số sản phẩm `PENDING_REVIEW` và đánh giá `REPORTED` đếm từ CSDL | `GET /api/admin/reports/overview` | Không tạo bản ghi chuông (`BR-NOTIF-02`) |
| Danh sách cảnh báo & lối tắt xử lý | Lối tắt sang hàng đợi duyệt sản phẩm, duyệt shop, kiểm duyệt đánh giá, xử lý tranh chấp | `GET /api/admin/reports/overview` | Chú ý các Refund `FAILED` hoặc giao dịch bất thường |

## Nút và hành động

| Nút | Icon | Hành động | Loading, disabled | Quyền |
| --- | --- | --- | --- | --- |
| Lọc khoảng thời gian | `Calendar` | Gọi lại `GET /api/admin/reports/overview?from=...&to=...` | `disabled` khi đang fetch | `ADMIN` |
| Duyệt sản phẩm chờ | `PackageCheck` | Điều hướng tới `/admin/products?status=PENDING_REVIEW` | Không | `ADMIN` |
| Xử lý đánh giá vi phạm | `Flag` | Điều hướng tới `/admin/reviews` | Không | `ADMIN` |

## Hiệu ứng

| Phần tử | Preset |
| --- | --- |
| Ngăn kéo sidebar trên mobile | `slide-panel` |
| Chuyển bộ lọc thời gian | `fade` |

## Trạng thái giao diện

- **Đang tải:** Skeleton 4–5 thẻ KPI và khu badge hàng đợi trên nền `surface`.
- **Rỗng:** Khi chưa phát sinh giao dịch hoặc hàng đợi bằng `0`, hiển thị các chỉ số `0` kèm câu *"Chưa có hoạt động phát sinh trong khoảng thời gian này."* và nút `Đặt lại bộ lọc`.
- **Lỗi:** Hiển thị thông báo lỗi từ Backend và nút `Thử lại`.
- **Không đủ quyền:** Chưa đăng nhập chuyển `/login?redirect=/admin`; tài khoản không có vai trò `ADMIN` chuyển `/403`.

## Validate và thông báo

| Trường hoặc hành động | Điều kiện | Thông báo |
| --- | --- | --- |
| Khoảng ngày `from` / `to` | `from <= to` | *"Ngày bắt đầu không được lớn hơn ngày kết thúc."* |

## Responsive

- **320px / 375px:** Sidebar mở dạng ngăn kéo (`slide-panel`), thẻ KPI xếp 1–2 cột, không tràn ngang.
- **768px / 1280px:** Sidebar trái `248px` (hiện badge đếm ngay cạnh mục Sản phẩm & Đánh giá), thẻ KPI hàng ngang gọn gàng.

## Tiêu chí nghiệm thu

- [ ] `ADMIN` mở `/admin` thấy đúng tổng người dùng, cửa hàng, sản phẩm, đơn hàng, GMV và badge đếm `PENDING_REVIEW` / `REPORTED` (`US-08`, `US-19`).
- [ ] `CUSTOMER` hoặc `SELLER` mở `/admin` bị chuyển hướng `/403` (`US-19`).
