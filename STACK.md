---
status: approved
updated: 2026-12-17
preset: react-express-prisma (tùy biến sang Next.js + NestJS + TypeScript)
---

# Stack

Bản chốt công nghệ của dự án. Agent chỉ dùng công nghệ và thư viện có trong file này. Lý do chọn nằm ở các ADR trong [docs/dev-logs/adr/](docs/dev-logs/adr/). Phương án và đánh đổi nằm ở [docs/techs/decision-checklist.md](docs/techs/decision-checklist.md).

## Lựa chọn

| Hạng mục | Lựa chọn | Phiên bản | ADR |
| --- | --- | --- | --- |
| Cấu trúc repo | 2 project riêng (`FE_RendVyn/`, `BE_RendVyn/`), không workspace gốc | — | [ADR-0002](docs/dev-logs/adr/0002-repo-structure-and-typescript.md) |
| Ngôn ngữ | TypeScript (cả FE và BE) | Chốt khi khởi tạo | [ADR-0002](docs/dev-logs/adr/0002-repo-structure-and-typescript.md) |
| Frontend | Next.js (App Router), Tailwind CSS, TanStack Query, axios, react-hook-form + zod, lucide-react, framer-motion, dayjs *(3D & UI library: Chưa chốt)* | Chốt khi khởi tạo | [ADR-0003](docs/dev-logs/adr/0003-frontend-nextjs-app-router.md) |
| Backend | Node.js LTS, NestJS, `@nestjs/cqrs`, `class-validator` + `class-transformer`, `@nestjs/swagger`, `helmet`, `@nestjs/throttler`, CORS tích hợp (`app.enableCors()`) | Node.js 22 LTS (22.18.0 local) | [ADR-0004](docs/dev-logs/adr/0004-backend-nestjs-and-prisma.md), [ADR-0011](docs/dev-logs/adr/0011-clean-architecture-and-cqrs.md) |
| ORM | Prisma | 6.x (chốt minor/patch khi khởi tạo) | [ADR-0004](docs/dev-logs/adr/0004-backend-nestjs-and-prisma.md) |
| Tài liệu API | Markdown `docs/api-spec/api-spec.md` (nguồn chuẩn) + Swagger UI (`@nestjs/swagger` khi dev) | — | [ADR-0004](docs/dev-logs/adr/0004-backend-nestjs-and-prisma.md) |
| CSDL và nơi chạy | PostgreSQL (Docker local kèm DB test riêng; Supabase hoặc Neon khi deploy) | Chốt khi khởi tạo | [ADR-0005](docs/dev-logs/adr/0005-database-postgresql-and-redis.md) |
| Cache | Redis tùy chọn (rate limit, cache, dự phòng BullMQ Phase 3; tắt được) | Chốt khi khởi tạo | [ADR-0005](docs/dev-logs/adr/0005-database-postgresql-and-redis.md) |
| Tìm kiếm | PostgreSQL (Prisma + Full-Text Search / `pg_trgm`) cho tìm kiếm/lọc văn bản; tìm kiếm bằng hình ảnh đi qua `AiModule` *(chi tiết `pgvector`/embedding: Chưa chốt — Phase 2/3)* | — | [ADR-0005](docs/dev-logs/adr/0005-database-postgresql-and-redis.md) |
| Xác thực | JWT tự làm trên NestJS (access ngắn hạn + refresh xoay vòng lưu hash DB) + OTP email | — | [ADR-0006](docs/dev-logs/adr/0006-authentication-jwt-and-otp.md) |
| Lưu file | Cloudinary chỉ dùng cho ảnh công khai Phase 1 (`JPEG/PNG/WebP`, tối đa `5 MB/ảnh`; không lưu ảnh quét phòng riêng tư); hỗ trợ fallback `STORAGE_DRIVER=local` khi dev offline *(file 3D `.glb`/`.gltf` & ảnh quét phòng tạm TTL: Chưa chốt — Phase 2/3)* | Chốt khi khởi tạo | — |
| Email | Mailpit (Docker local khi dev) + Resend hoặc Brevo HTTP API (khi deploy) | — | [ADR-0009](docs/dev-logs/adr/0009-deployment-vercel-and-render.md) |
| Lập lịch job | `@nestjs/schedule` (dev) + GitHub Actions scheduled workflow gọi endpoint nội bộ bảo vệ bằng `CRON_SECRET` khi deploy trên Render gói free | Chốt khi khởi tạo | [ADR-0009](docs/dev-logs/adr/0009-deployment-vercel-and-render.md) |
| Thanh toán | COD + Stripe Test Mode (webhook, idempotency, partial/full refund) | Chốt khi khởi tạo | [ADR-0007](docs/dev-logs/adr/0007-payment-stripe-sandbox.md) |
| AI | `AiModule` dạng adapter trong BE (ưu tiên Gemini API / OpenAI-compatible, timeout, structured output & fallback; AI vision/3D Phase 3 quyết định sau) | Chốt khi khởi tạo | [ADR-0008](docs/dev-logs/adr/0008-ai-adapter-module.md) |
| Realtime | Socket.IO (`@nestjs/websockets`, `@nestjs/platform-socket.io`, `socket.io-client`) với cơ chế mặc định `transports: ['polling', 'websocket']` (kết nối an toàn qua HTTP rồi tự upgrade lên WebSocket, giữ polling nếu WebSocket bị chặn) cho thông báo chuông & trạng thái xử lý nền | Chốt khi khởi tạo | [ADR-0010](docs/dev-logs/adr/0010-realtime-socketio-fallback.md) |
| Kiểm thử | BE: Jest + Supertest trên DB test riêng (bắt buộc mock/adapter cho Stripe, AI, Cloudinary, không gọi mạng thật trong CI); FE: lint + build + playwright-cli | Chốt khi khởi tạo | — |
| Deploy FE | Vercel | — | [ADR-0009](docs/dev-logs/adr/0009-deployment-vercel-and-render.md) |
| Deploy BE | Render | — | [ADR-0009](docs/dev-logs/adr/0009-deployment-vercel-and-render.md) |
| CI | GitHub Actions (gitleaks, sync-agents, lint, build, test) | — | — |
| Package manager | pnpm | 12.x (12.6.0 local) | — |
| Định dạng code | ESLint + Prettier | Chốt khi khởi tạo | — |

## Thư viện được phép

<!-- Liệt kê theo FE và BE. Agent không thêm thư viện ngoài danh sách này khi chưa được người dùng đồng ý. -->

### Frontend

- **Framework & Ngôn ngữ:** `next` (App Router), `react`, `react-dom`, `typescript`
- **Styling & Icon & Motion:** `tailwindcss`, `lucide-react`, `framer-motion`
- **Server state, HTTP & Realtime:** `@tanstack/react-query`, `axios`, `socket.io-client`
- **Form & Validate & Ngày giờ:** `react-hook-form`, `@hookform/resolvers`, `zod`, `dayjs` (locale `vi`)
- **Công cụ dev & Chất lượng:** `eslint`, `prettier`
- *(Thư viện 3D và thư viện UI component bổ sung sau khi chốt ở mục Chưa chốt.)*

### Backend

- **Framework & Ngôn ngữ:** `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `@nestjs/config`, `@nestjs/cqrs`, `typescript`
- **CSDL & ORM & Cache:** `@prisma/client`, `prisma` (v6), driver Redis tùy chọn (`ioredis`; `@nestjs/bullmq` chỉ cài khi bật hàng đợi xử lý bất đồng bộ ở Phase 3)
- **Validate & Tài liệu API:** `class-validator`, `class-transformer`, `@nestjs/swagger`
- **Bảo mật, Xác thực, Realtime & Lập lịch:** `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`, `bcrypt`, `helmet`, `@nestjs/throttler`, `@nestjs/websockets`, `@nestjs/platform-socket.io`, `socket.io`, `@nestjs/schedule` *(không cài gói `cors` rời vì dùng `app.enableCors()` tích hợp sẵn trong NestJS; `@socket.io/redis-adapter` chỉ cần khi scale nhiều instance)*
- **Upload & Lưu ảnh:** `multer`, `cloudinary` *(hỗ trợ `STORAGE_DRIVER=local` fallback khi dev offline)*
- **Email:** `nodemailer` (kết nối Mailpit local khi dev) và SDK/HTTP client cho Resend hoặc Brevo khi deploy
- **Thanh toán:** `stripe` (Test Mode)
- **AI:** HTTP client / SDK adapter trong `AiModule` theo nhà cung cấp đã chốt (ưu tiên Gemini API / OpenAI-compatible)
- **Kiểm thử & Công cụ dev:** `jest`, `@nestjs/testing`, `supertest`, `eslint`, `prettier`

## Không dùng

<!-- Công nghệ đã cân nhắc và loại, kèm lý do ngắn, để agent không tự đề xuất lại. -->

- **Event Sourcing và tách Read DB vật lý ở MVP:** Dùng Pragmatic CQRS trên cùng một PostgreSQL để tránh quá tải hạ tầng cho dự án 1 người.
- **Next.js API Routes / Server Actions để xử lý nghiệp vụ BE hoặc truy cập DB trực tiếp:** Tách rõ FE và BE để phục vụ portfolio Backend Developer.
- **Express 5 thuần (preset):** Chọn NestJS để có kiến trúc module/DI chuẩn doanh nghiệp và test Jest/Supertest có sẵn.
- **JavaScript thuần / CommonJS:** Chọn TypeScript cả FE và BE để giảm lỗi kiểu dữ liệu khi nghiệp vụ phức tạp.
- **React 19 + Vite / React Router 7 (preset):** Đã thay bằng Next.js (App Router).
- **Chuyển khoản thủ công VietQR (preset):** Không đáp ứng yêu cầu cổng thanh toán trực tuyến Sandbox, webhook và hoàn tiền tự động; đã thay bằng Stripe Test Mode.
- **Chat trực tiếp / Livestream qua WebSocket ở MVP:** Nằm ngoài phạm vi MVP; Socket.IO chỉ dùng để đẩy thông báo trên chuông và trạng thái xử lý nền.
- **Upload hoặc lưu trữ file video căn phòng:** Loại bỏ hoàn toàn theo cập nhật nghiệp vụ (dùng `MANUAL_BUILDER`, `IMAGE_UPLOAD`, `GUIDED_SCAN`).
- **Script Node gọi HTTP test trực tiếp vào DB dùng chung (preset):** Thay bằng Jest + Supertest chạy trên DB test riêng để không làm bẩn dữ liệu.

## Hệ quả cho các giai đoạn sau

<!-- Những gì giai đoạn 3 kiến trúc và giai đoạn 4 rules phải bám theo, ví dụ phân tầng, kiểu response, cách chạy test. -->

- **Phân tầng Backend (NestJS — Pragmatic Clean Architecture + CQRS):** Tổ chức mỗi module nghiệp vụ thành 4 lớp: `domain/` (entity, value object, domain error, repository interface — không phụ thuộc Prisma/NestJS), `application/` (`commands/`, `queries/`, `events/`, `dto/`), `infrastructure/` (Prisma repository, adapter dịch vụ ngoài) và `presentation/` (`controller`, `gateway`). Controller chỉ validate DTO và điều phối qua `CommandBus` / `QueryBus`; `CommandHandler` xử lý ghi và mở `prisma.$transaction` khi cần; `QueryHandler` đọc tối ưu; việc phụ (tạo thông báo trên chuông, đẩy Socket.IO, gửi email) kích hoạt qua `EventBus` nằm ngoài transaction.
- **Chuẩn Response & Lỗi BE:** Giữ envelope thống nhất `{ success, message, data }` (danh sách trả `data.items` và `data.pagination`), validation toàn cục bằng `ValidationPipe` (`whitelist: true`), bắt lỗi Prisma/nghiệp vụ thống nhất qua Exception Filter và `AppError` / Nest `HttpException`.
- **Xác thực & Phân quyền BE:** Kết hợp `JwtAuthGuard` và `RolesGuard` kiểm tra cả vai trò (`GUEST`, `CUSTOMER`, `SELLER`, `ADMIN`), trạng thái tài khoản (`ACTIVE`/`LOCKED`) và quyền sở hữu tài nguyên trên server.
- **Realtime (Socket.IO):** Gateway xác thực JWT ngay tại `auth` handshake và tự động join room riêng `user:<userId>` (không broadcast chéo người dùng); dùng cấu hình mặc định `transports: ['polling', 'websocket']` để kết nối an toàn qua HTTP long-polling rồi tự upgrade lên WebSocket (hoặc giữ polling nếu mạng/proxy chặn WebSocket). Khi tài khoản bị `LOCKED` hoặc đăng xuất, BE chủ động ngắt kết nối toàn bộ socket trong room `user:<userId>`; ở FE, sau mỗi lần refresh access token, client cập nhật `socket.auth.token` để tránh bị từ chối khi reconnect.
- **Hợp đồng Webhook & Idempotency:** Route webhook Stripe phải giữ `rawBody` để xác minh chữ ký; ghi nhận thanh toán và hoàn tiền phải có cơ chế idempotency chống xử lý trùng.
- **Tài liệu API:** `docs/api-spec/api-spec.md` vẫn là nguồn chuẩn cho contract FE–BE; `@nestjs/swagger` dùng để xem và thử nghiệm API khi dev.
- **Quy ước Frontend (Next.js App Router):** Component không gọi `axios` trực tiếp, mọi request đi qua `src/api/<module>Api.ts` dùng chung `axiosClient` (tự gắn Bearer token và refresh khi gặp 401). Enum, route, role, status quản lý tập trung tại `src/constants/` và giữ khớp với `docs/business/enum.md`. Server state dùng TanStack Query; form dùng `react-hook-form` + `zod`.
- **CSDL & Kiểm thử:** Dùng PostgreSQL trong Docker Compose cho dev và tách riêng DB test cho Jest + Supertest; bắt buộc dùng lớp mock/adapter cho Stripe, AI và Cloudinary khi chạy test tự động (không gọi mạng thật trong CI) và hỗ trợ fallback local (`STORAGE_DRIVER=local`, mock AI) khi dev offline. Chỉ chủ dự án (Owner) chạy `prisma migrate deploy` trên production; cấm `prisma migrate reset` và seed lại trên DB deploy; dữ liệu có quan hệ ẩn bằng trạng thái thay vì xóa cứng.
- **Múi giờ & Tiền tệ:** DB/API lưu thời gian chuẩn `UTC` (`timestamptz`, ISO 8601), FE hiển thị `UTC+7` bằng `dayjs`; tiền tệ `VND` lưu số nguyên (`Int`/`BigInt`), FE format bằng `Intl.NumberFormat('vi-VN')`. Lưu ý Stripe xử lý `VND` là *zero-decimal currency* và đơn test thanh toán online tối thiểu `>= 15.000 VND`.
- **Bố trí `.env` và bí mật:** Tách riêng `/.env` (Docker Compose gốc), `FE_RendVyn/.env.local`, `BE_RendVyn/.env` kèm `.env.example` tương ứng ở từng thư mục; toàn bộ `.env*` thật nằm trong `.gitignore` và kiểm soát bằng `gitleaks`.
- **Giới hạn gói miễn phí & lưu ý demo:** Render gói free tự ngủ sau 15 phút không truy cập (dùng GitHub Actions scheduled workflow gọi endpoint cron nội bộ có `CRON_SECRET` để không lỡ job và gọi đánh thức trước khi demo); Supabase gói free tự tạm dừng sau 7 ngày không truy cập (cần ping định kỳ hoặc ưu tiên Neon); chú ý hạn mức gói miễn phí của Cloudinary, Resend/Brevo và AI API.
- **Cập nhật Rules ở Giai đoạn 4:** Cần điều chỉnh `.agents/rules/backend.md`, `.agents/rules/frontend.md`, `.agents/rules/database.md` cho khớp NestJS + Next.js + TypeScript + pnpm thay vì preset Express + Vite + npm, sau đó chạy `node scripts/sync-agents.mjs`.

## Chưa chốt

1. **Nghiệp vụ đầu vào chưa duyệt:** Bộ stack được chọn trong khi 5 tài liệu Giai đoạn 1 (`PRODUCT.md`, `business-rules.md`, `enum.md`, `rbac-matrix.md`, `user-stories.md`) vẫn đang ở `status: draft`. Cần rà soát lại nếu phạm vi nghiệp vụ thay đổi khi duyệt.
2. **Phiên bản thư viện cụ thể:** Các phiên bản minor/patch của Next.js, NestJS, Prisma và gói phụ thuộc sẽ ghi phiên bản thật vào `STACK.md` ngay khi khởi tạo `FE_RendVyn/` và `BE_RendVyn/`.
3. **Thư viện 3D cho Frontend (Phase 2):** Chưa chốt giữa Three.js + React Three Fiber, Three.js thuần, hoặc Babylon.js.
4. **Thư viện UI component cho Frontend:** Chưa chốt giữa `shadcn/ui`, tự viết trong `components/ui`, hoặc thư viện UI khác.
5. **Lưu trữ file 3D (`.glb`/`.gltf`) và ảnh quét phòng tạm có TTL (Phase 2/3):** Đã chọn Cloudinary cho ảnh công khai Phase 1; nơi lưu model 3D và ảnh quét phòng riêng tư có hạn tự xóa (S3-compatible / Cloudflare R2 / Supabase Storage / giải pháp khác) để chốt trước Phase 2/3.
6. **Nhà cung cấp AI cụ thể & AI vision/3D (Phase 3):** Đã chốt kiến trúc `AiModule` dạng adapter, nhưng chưa chốt dùng Gemini API hay nhà cung cấp OpenAI-compatible cụ thể, và chưa chốt công nghệ tái dựng 3D từ ảnh ở Phase 3.
7. **Dịch vụ deploy CSDL và Email production:** Chưa chốt chọn **Supabase** hay **Neon** cho PostgreSQL production, và **Resend** hay **Brevo** HTTP API cho gửi email production.
8. **Cơ chế tìm kiếm sản phẩm bằng hình ảnh (Phase 2/3):** Đã chọn đi qua `AiModule`; chi tiết kỹ thuật lưu và truy vấn vector đặc trưng (`pgvector` trên PostgreSQL hay giải pháp embedding qua model) để chốt ở Phase 2/3.
