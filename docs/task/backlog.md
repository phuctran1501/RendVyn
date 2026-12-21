# Backlog

Danh sách công việc chia theo từng task issue cho **nhóm 3 thành viên Fullstack (1–2 tháng)**, bám sát [user-stories.md](../requirements/user-stories.md), [business-rules.md](../business/business-rules.md), [api-spec.md](../api-spec/api-spec.md), [page-map.md](../ui-ux/page-map.md) và [definition-of-done.md](../standards/definition-of-done.md).

## Quy tắc quản lý Task & GitHub Issues

- **Không chia Milestone:** quản lý thẳng theo danh sách task issue dưới đây (hoặc gắn label ưu tiên `P0` / `P1`).
- **Quy tắc đặt tên issue:** `[Loại task] Tên task`, dùng bộ 6 tiền tố chính + `[DOCS]` khi cần:
  - `[SETUP]` Hạ tầng, scaffold project, Docker, CI/CD, cấu hình dùng chung
  - `[DB]` Schema Prisma, migration, index, seed dữ liệu
  - `[FEATURE]` API & nghiệp vụ Backend (Clean Architecture + CQRS) hoặc tích hợp fullstack một chức năng
  - `[UI]` Trang và component Frontend theo `DESIGN_SYSTEM.md` & `/page-spec`
  - `[TEST]` Unit test, Integration test (Jest + Supertest), E2E (`playwright-cli`)
  - `[FIX]` Sửa lỗi sau review/kiểm thử
  - `[DOCS]` Bổ sung chi tiết `api-spec.md`, `/page-spec`, ADR
- **Kích thước & phân công:** mỗi task hoàn thành trong `0.5–1` ngày; tách rõ việc Backend và Frontend hoặc ghép cặp cho 3 thành viên Fullstack nhận song song sau khi xong nhóm `[SETUP]`/`[DB]` nền tảng.
- **Trạng thái trong bảng:** `todo`, `doing`, `review`, `done`, `blocked`. Task chỉ chuyển `done` khi đạt [definition-of-done.md](../standards/definition-of-done.md) (có ít nhất 1 thành viên khác duyệt PR).

---

## Mục tiêu hiện tại

1. Hoàn thiện tài liệu chi tiết đợt đầu (`api-spec.md` & `/page-spec` cụm `P0`) và khởi tạo khung `BE_RendVyn/`, `FE_RendVyn/`, Docker DB (`T-01` → `T-06`).
2. Hoàn thành toàn bộ nghiệp vụ thương mại điện tử `P0` trong tháng 1 (`T-07` → `T-32`).
3. Hoàn thành Spatial Commerce & AI `P1` trong tháng 2 (`T-33` → `T-42`). *(Mở rộng `P2`: `US-01`, `US-02`, `US-03` triển khai sau khi `P1` ổn định.)*

---

## Giai đoạn 1 — `P0`: Thương mại điện tử cốt lõi

| Mã | Tên task issue | Story | BR | Vùng | Người làm | Trạng thái | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `T-01` | `[SETUP] Chạy Docker local (postgres, postgres_test, mailpit) & cấu hình .env mẫu` | — | — | hạ tầng | — | `todo` | Chạy `setup.mjs` trên cả 3 máy |
| `T-02` | `[SETUP] Khởi tạo BE_RendVyn (NestJS, CQRS, Global Filter, Swagger, Healthcheck)` | — | — | BE | — | `todo` | Tham chiếu `ADR-0004`, `ADR-0011` |
| `T-03` | `[DB] Khởi tạo Prisma schema đợt 1 (18 enum, 35 model P0-P1) & prisma/seed.ts` | `US-06`, `US-08` | `BR-CATALOG-01` | DB | — | `todo` | Seed `ADMIN` từ env, danh mục/thương hiệu |
| `T-04` | `[SETUP] Khởi tạo FE_RendVyn (Next.js App Router, theme.css, shadcn/ui, Font, Motion)` | — | — | FE | — | `todo` | Token khớp `DESIGN_SYSTEM.md` |
| `T-05` | `[SETUP] Dựng layout 5 vùng, axiosClient refresh 401, AuthContext & SocketProvider` | `US-06`, `US-21` | `BR-AUTH-03`, `BR-NOTIF-02` | FE | — | `todo` | Route guard `(authenticated)/(customer)/(seller)/(admin)` |
| `T-06` | `[SETUP] Cấu hình GitHub Actions CI (gitleaks, sync-agents, contrast, lint, build, test)` | — | — | hạ tầng | — | `todo` | Chạy `pnpm` trên Node 22 |
| `T-07` | `[FEATURE] Xây dựng module auth (đăng ký, OTP email, đăng nhập, refresh rotation, quên MK)` | `US-06` | `BR-AUTH-03` | BE | — | `todo` | Kèm `mail` Mailpit + `@nestjs/throttler` |
| `T-08` | `[UI] Dựng các trang xác thực (/login, /register, /forgot-password), /403 & thiết kế lại trang 404` | `US-06` | `BR-AUTH-03` | FE | — | `todo` | Gồm thiết kế lại `not-found.tsx` đồng bộ thẻ lỗi `/403` |
| `T-09` | `[FEATURE] Xây dựng module users (hồ sơ, địa chỉ 2 cấp, wishlist, ADMIN khóa/mở tài khoản)` | `US-06`, `US-09`, `US-12` | `BR-AUTH-03`, `BR-CATALOG-04` | BE | — | `todo` | `LOCKED` ngắt Socket.IO room `user:<id>` |
| `T-10` | `[UI] Dựng cụm trang tài khoản (/account, /account/addresses, /account/wishlist, /admin/users)` | `US-06`, `US-09`, `US-12` | `BR-AUTH-03`, `BR-CATALOG-04` | FE | — | `todo` | Dùng chung `(authenticated)` cho `/account` |
| `T-11` | `[FEATURE] Xây dựng module storage (Cloudinary public-images & PrivateFile Signed URL)` | `US-07`, `US-08`, `US-18` | `BR-CATALOG-05` | BE | — | `todo` | Fallback `STORAGE_DRIVER=local` |
| `T-12` | `[FEATURE] Xây dựng module shops (đăng ký mở shop, nộp lại hồ sơ, ADMIN duyệt/tạm khóa)` | `US-07` | `BR-AUTH-01`, `BR-CATALOG-05` | BE | — | `todo` | Tài liệu xác minh lưu `PrivateFile` |
| `T-13` | `[UI] Dựng luồng đăng ký & quản lý cửa hàng (/account/become-seller, /seller/shop, /admin/shops, /shops/[slug])` | `US-07` | `BR-AUTH-01`, `BR-CATALOG-05` | FE | — | `todo` | Nộp lại `REJECTED` ở `/account/become-seller` |
| `T-14` | `[FEATURE] Xây dựng module catalog phần công khai & ADMIN (danh mục, thương hiệu, FTS/pg_trgm, so sánh)` | `US-08`, `US-09` | `BR-CATALOG-01`, `BR-CATALOG-03` | BE | — | `todo` | Index FTS + `pg_trgm` trên `Product` |
| `T-15` | `[FEATURE] Xây dựng module catalog phần SELLER & kiểm duyệt SP/3D (biến thể, bounding box, availableStock)` | `US-08` | `BR-CATALOG-02`, `BR-CATALOG-06`, `BR-CATALOG-07`, `BR-INV-01` | BE | — | `todo` | Sửa giá/tồn kho không ẩn SP |
| `T-16` | `[UI] Dựng trang chủ, tìm kiếm, so sánh & chi tiết SP công khai (/, /products, /products/compare, /products/[slug])` | `US-09` | `BR-CATALOG-03`, `BR-CATALOG-07` | FE | — | `todo` | Thanh hành động cố định mobile |
| `T-17` | `[UI] Dựng cụm quản lý sản phẩm SELLER & duyệt ADMIN (/seller/products/*, /admin/catalog, /admin/products)` | `US-08` | `BR-CATALOG-01`, `BR-CATALOG-06` | FE | — | `todo` | Khóa nút sửa khi shop `SUSPENDED` |
| `T-18` | `[FEATURE] Xây dựng module cart đa shop (thêm/sửa/xóa, chặn tự mua shop mình, check availableStock)` | `US-11`, `US-12` | `BR-CART-01`, `BR-CART-02`, `BR-INV-02`, `BR-ORDER-12` | BE | — | `todo` | Trả `403` nếu `SELLER` mua hàng shop mình |
| `T-19` | `[UI] Dựng trang giỏ hàng đa nhà bán hàng (/cart)` | `US-11` | `BR-CART-01`, `BR-CART-02` | FE | — | `todo` | Chọn từng món hoặc từng nhóm shop |
| `T-20` | `[FEATURE] Xây dựng module promotions (mã SHOP/PLATFORM, preview, phân bổ giảm giá, hoàn lượt khi hủy)` | `US-12`, `US-16` | `BR-PROMO-01`..`05` | BE | — | `todo` | Tối đa `1 SHOP/shop + 1 PLATFORM` |
| `T-21` | `[UI] Dựng trang quản lý khuyến mãi (/seller/promotions, /admin/promotions)` | `US-16` | `BR-PROMO-01`, `BR-PROMO-02` | FE | — | `todo` | Chỉ xem khi shop `SUSPENDED` |
| `T-22` | `[FEATURE] Xây dựng module orders phần checkout (phí ship khu vực, tách đơn, reservedStock, idempotencyKey)` | `US-12`, `US-14` | `BR-CART-03`, `BR-ORDER-01`..`03`, `BR-ORDER-07`, `BR-INV-03` | BE | — | `todo` | Chống race condition trong `$transaction` |
| `T-23` | `[FEATURE] Xây dựng module payments (COD per-order, Stripe Checkout session, webhook rawBody, sync, late PAID auto-refund)` | `US-13` | `BR-PAY-01`..`06`, `BR-INV-04` | BE | — | `todo` | `ProcessedWebhookEvent` + VND `>= 15.000` |
| `T-24` | `[UI] Dựng trang thanh toán & kết quả (/checkout, /checkout/result, /admin/payments)` | `US-12`, `US-13` | `BR-PAY-01`, `BR-PAY-06` | FE | — | `todo` | Ẩn thanh dưới mobile, thử lại Stripe `FAILED` |
| `T-25` | `[FEATURE] Xây dựng vòng đời đơn hàng, module returns & hoàn tiền (hủy, nhận hàng, vận chuyển thủ công, hoàn kho, COD proof)` | `US-14`, `US-15` | `BR-ORDER-04`..`12`, `BR-INV-04`, `BR-INV-05`, `BR-PAY-06` | BE | — | `todo` | Ẩn đơn online chưa `PAID` với `SELLER` |
| `T-26` | `[UI] Dựng trang đơn hàng & trả hàng (/account/orders/*, /account/returns, /seller/orders/*, /seller/returns, /admin/orders)` | `US-13`, `US-14`, `US-15` | `BR-ORDER-04`..`11` | FE | — | `todo` | Gồm cấu hình `ShippingZoneRate` cho `ADMIN` |
| `T-27` | `[FEATURE] Xây dựng module disputes & reviews (tranh chấp 3 bên, đánh giá COMPLETED, reply, report, kiểm duyệt)` | `US-17`, `US-18` | `BR-AUTH-02`, `BR-REVIEW-01`..`04`, `BR-ORDER-12` | BE | — | `todo` | Bằng chứng tranh chấp dùng `PrivateFile` |
| `T-28` | `[UI] Dựng trang tranh chấp & kiểm duyệt đánh giá (/account/disputes/*, /seller/disputes/*, /admin/disputes/*, /admin/reviews)` | `US-17`, `US-18` | `BR-AUTH-02`, `BR-REVIEW-03`, `BR-REVIEW-04` | FE | — | `todo` | Tab phản hồi đánh giá ở `/seller/products/[id]` |
| `T-29` | `[FEATURE] Xây dựng module notifications, realtime Socket.IO, reports & scheduler jobs (SLA 48h/3d/7d/30m)` | `US-15`, `US-19`, `US-21` | `BR-NOTIF-01`, `BR-NOTIF-02`, `BR-REPORT-01`, `BR-REPORT-02`, `BR-ORDER-10`, `BR-ORDER-12` | BE | — | `todo` | 12 mã `NotificationType` + `x-cron-secret` |
| `T-30` | `[UI] Dựng chuông thông báo, Dashboard báo cáo & badge ADMIN (/account/notifications, /seller, /admin)` | `US-19`, `US-21` | `BR-NOTIF-02`, `BR-REPORT-01`, `BR-REPORT-02` | FE | — | `todo` | Phân biệt Toast / Badge / Chuông |
| `T-31` | `[TEST] Viết Integration Test (Jest + Supertest) cho các luồng P0 (auth, tồn kho đồng thời, tách đơn, Stripe/refund, RBAC)` | `US-06`..`US-19`, `US-21` | `BR-INV-03`, `BR-PAY-04`, `BR-PAY-06` | test | — | `todo` | Chạy trên `postgres_test` cổng `5433` |
| `T-32` | `[TEST] Kiểm thử E2E luồng mua hàng P0 đa shop trên trình duyệt thật & hoàn tất demo tháng 1` | `US-06`..`US-19`, `US-21` | `BR-ORDER-01`, `BR-PAY-01` | test | — | `todo` | Dùng `playwright-cli` 320/375/768/1280px |

---

## Giai đoạn 2 — `P1`: Spatial Commerce và AI

| Mã | Tên task issue | Story | BR | Vùng | Người làm | Trạng thái | Ghi chú |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `T-33` | `[DOCS] Chốt thư viện 3D FE & kho lưu trữ file .glb/.gltf (viết ADR mới và cập nhật STACK.md)` | `US-04`, `US-20` | `BR-SPATIAL-01` | docs | — | `todo` | Three.js/R3F vs Babylon; R2/Supabase/S3 |
| `T-34` | `[FEATURE] Xây dựng module rooms phần CRUD & Manual Room Builder (tạo phòng CONFIRMED, nhiều phương án, xóa riêng tư)` | `US-05`, `US-20` | `BR-ROOM-01`, `BR-DATA-03`, `BR-DATA-04`, `BR-SPATIAL-06` | BE | — | `todo` | Chặn `401`/`403` người khác xem phòng |
| `T-35` | `[FEATURE] Xây dựng kiểm tra tương thích vật lý 3D, đồ OWNED/TO_BUY, cảnh báo đổi giá/hết hàng & từ thiết kế vào giỏ` | `US-04`, `US-10`, `US-11` | `BR-AI-04`, `BR-SPATIAL-01`..`05` | BE | — | `todo` | Chặn `409` nếu phòng chưa `CONFIRMED` |
| `T-36` | `[FEATURE] Xây dựng không gian 3D mẫu công khai cho GUEST (sample-rooms CRUD ADMIN & danh sách public)` | `US-09` | `BR-CATALOG-03` | BE | — | `todo` | Kịch bản `P1` trong `US-09` |
| `T-37` | `[FEATURE] Xây dựng AiModule adapter (gợi ý bố trí theo ngân sách 15tr, đối chiếu SP ACTIVE thật, fallback khi AI lỗi)` | `US-10`, `US-20` | `BR-AI-01`, `BR-AI-05`, `BR-AI-06`, `BR-SPATIAL-04` | BE | — | `todo` | Không gián đoạn TMĐT khi AI sập |
| `T-38` | `[UI] Dựng danh sách phòng & Manual Room Builder (/rooms, /rooms/new)` | `US-05`, `US-20` | `BR-ROOM-01`, `BR-DATA-04` | FE | — | `todo` | Nhập dài/rộng/cao + xóa phòng |
| `T-39` | `[UI] Dựng Studio không gian 3D & AI gợi ý (/rooms/[id]) — desktop & chế độ xem mobile 375px` | `US-04`, `US-10`, `US-11` | `BR-SPATIAL-01`..`06`, `BR-AI-06` | FE | — | `todo` | Ẩn thanh dưới mobile, nút chuyển vào giỏ |
| `T-40` | `[UI] Dựng trang không gian 3D mẫu & quản trị mẫu (/sample-rooms, /admin/sample-rooms)` | `US-09` | `BR-CATALOG-03` | FE | — | `todo` | Ẩn thanh dưới mobile ở `/sample-rooms` |
| `T-41` | `[TEST] Kiểm thử Integration & E2E kịch bản demo trọng tâm (phòng ngủ 15tr → AI gợi ý → giỏ → tách đơn)` | `US-04`, `US-05`, `US-10`, `US-20` | `BR-AI-05`, `BR-AI-06`, `BR-SPATIAL-05` | test | — | `todo` | Kịch bản demo chính trong `PRODUCT.md` |
| `T-42` | `[SETUP] Triển khai Vercel (FE), Render (BE), Managed PostgreSQL & GitHub Actions Cron kiểm tra production` | — | `BR-ORDER-10`, `BR-INV-04` | hạ tầng | — | `todo` | Điền URL thật vào `deployment.md` |

---

## Đã xong

| Mã | Việc | PR |
| --- | --- | --- |
| — | — | — |
