<div align="center">


# RENDVYN — Nền Tảng Thương Mại Điện Tử Nội Thất Đa Nhà Bán Hàng Tích Hợp AI & Không Gian 3D

[![Live Demo](https://img.shields.io/badge/live%20demo-rend--vyn.vercel.app-000000.svg?logo=vercel&logoColor=white)](https://rend-vyn.vercel.app)
[![API Health](https://img.shields.io/badge/api%20health-rendvyn.onrender.com-46E3B7.svg?logo=render&logoColor=black)](https://rendvyn.onrender.com/api/health)
[![CI](https://github.com/phuctran1501/RendVyn/actions/workflows/ci.yml/badge.svg)](https://github.com/phuctran1501/RendVyn/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![Node.js](https://img.shields.io/badge/node-22%20LTS-339933.svg?logo=nodedotjs&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-12.x-F69220.svg?logo=pnpm&logoColor=white)

![Next.js 16](https://img.shields.io/badge/Next.js%2016-%23000000.svg?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React 19](https://img.shields.io/badge/React%2019-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20v4-%2306B6D4.svg?style=for-the-badge&logo=tailwindcss&logoColor=white)
![NestJS 11](https://img.shields.io/badge/NestJS%2011-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)
![Prisma 6](https://img.shields.io/badge/Prisma%206-%232D3748.svg?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)
<br>
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-%23DD0031.svg?style=for-the-badge&logo=redis&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)
![Cloudflare R2](https://img.shields.io/badge/Cloudflare%20R2-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-%232671E5.svg?style=for-the-badge&logo=githubactions&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-%23000000.svg?style=for-the-badge&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)

</div>

---


**RENDVYN** là nền tảng thương mại điện tử đa nhà bán hàng chuyên về nội thất, tích hợp trí tuệ nhân tạo và mô phỏng không gian 3D (**Spatial Commerce**). Hệ thống được thiết kế theo kiến trúc **Pragmatic Clean Architecture + CQRS** ở Backend và **hệ thống thiết kế tối giản chuẩn WCAG AA** ở Frontend, cho phép khách hàng tạo căn phòng 3D không cần tải lên video, đặt thử sản phẩm nội thất thực tế đang bán, kiểm tra kích thước/va chạm và mua sắm trực tiếp từ bản thiết kế — hoặc mua hàng trực tuyến thông thường mà không bắt buộc qua AI/3D.

---

## 1. Bài toán & Giải pháp

**Vấn đề thực tế:**

- **Khách hàng khó hình dung và kiểm soát chi phí:** Khó biết sản phẩm có vừa kích thước căn phòng không, khó phối màu sắc/phong cách, dễ va chạm vật cản và tốn chi phí trả hàng khi mua nhầm.
- **Nhà bán hàng khó tư vấn trực quan:** Khó giúp khách hình dung sản phẩm trong không gian thật, mất nhiều thời gian tư vấn kích thước và phát sinh đơn hoàn trả.
- **Chi phí lưu trữ & rủi ro riêng tư từ video:** Tải lên và lưu trữ video căn phòng tốn băng thông, chi phí lưu trữ, thời gian xử lý và dễ lộ không gian sống riêng tư.

  **Giải pháp của RENDVYN:**
- **Spatial Commerce không dùng video:** Hỗ trợ 3 phương thức tạo phòng gồm **Manual Room Builder** (`P1`), **Image Upload** và **Guided Room Scan** (`P2` — chỉ lọc và gửi khung hình cần thiết, tuyệt đối không tải lên video). Liên kết trực tiếp mô hình 3D với sản phẩm/biến thể thực tế (`TO_BUY`) phân biệt rõ đồ đã sở hữu (`OWNED`).
- **Sàn thương mại điện tử đa nhà bán hàng hoàn chỉnh:** Tồn kho giữ chỗ (`reservedStock`) chống bán vượt số lượng, tách đơn tự động theo từng cửa hàng, khuyến mãi `SHOP`/`PLATFORM` phân bổ tỷ lệ xuống từng dòng hàng, hỗ trợ `COD` và `ONLINE_SANDBOX` (Stripe Test Mode).
- **AI có kiểm soát & bảo vệ quyền riêng tư:** AI chỉ đề xuất sản phẩm thật đang bán trên nền tảng (không bịa sản phẩm/giá); khách hàng phải xác nhận kích thước thực tế trước khi kiểm tra tương thích vật lý; mọi không gian sống và ảnh quét phòng luôn riêng tư trong MVP (ảnh quét chỉ lưu tạm `24h` rồi tự xóa); hệ thống TMĐT vẫn hoạt động bình thường khi AI không khả dụng.

---

## 2. Tính năng nổi bật

### 2.1. Cổng Khách hàng & Mua sắm (Public & Customer Portal)

- **Khám phá & Tìm kiếm sản phẩm:** Trang chủ, tìm kiếm kết hợp PostgreSQL FTS và `pg_trgm`, lọc đa tiêu chí (danh mục, thương hiệu, khoảng giá, kích thước `D × R × C`, phong cách), sắp xếp, phân trang và **so sánh song song tối đa 4 sản phẩm**.
- **Chi tiết sản phẩm & Yêu thích:** Chọn biến thể (màu sắc, chất liệu, kích thước, giá bán, tồn kho khả dụng động `availableStock`), xem ảnh/mô hình 3D, đánh giá 1–5 sao, lưu danh sách yêu thích và xem cửa hàng công khai.
- **Giỏ hàng đa shop & Checkout tách đơn:** Chọn từng món hoặc theo nhóm cửa hàng (chặn `SELLER` tự mua hàng shop mình), địa chỉ nhận hàng 2 cấp, áp tối đa `1 SHOP/shop + 1 PLATFORM`, tự động tách đơn con theo từng nhà bán hàng, chống tạo đơn trùng (`idempotencyKey`).
- **Thanh toán, Trả hàng & Thông báo Realtime:** Hỗ trợ `COD` (mỗi đơn con một giao dịch) và `ONLINE_SANDBOX` Stripe (dùng chung một giao dịch cho lượt checkout, tự hoàn tiền nếu thanh toán trễ); theo dõi vòng đời đơn hàng, hủy đơn, yêu cầu trả hàng/hoàn tiền từng món, mở tranh chấp và nhận thông báo chuông thời gian thực qua **Socket.IO**.

### 2.2. Không gian 3D & Trợ lý AI (Spatial Commerce — P1 & P2)

- **Không gian 3D mẫu công khai (`GUEST`+):** Trải nghiệm phòng 3D mẫu do `ADMIN` tạo trước khi đăng ký tài khoản.
- **Tạo & Quản lý phòng riêng tư:** **Manual Room Builder** (`P1`) nhập kích thước dài/rộng/cao, tạo và so sánh nhiều phương án thiết kế, xóa riêng tư toàn bộ dữ liệu phòng. Mở rộng `Image Upload` và `Guided Room Scan` ở `P2` (theo dõi tiến độ qua Socket.IO `room:reconstruction-progress`).
- **Đặt thử, Kiểm tra tương thích & AI gợi ý:** Kéo đặt/xoay đồ `TO_BUY` (gắn biến thể thật) và khối đại diện `OWNED`, kiểm tra vượt kích thước phòng/va chạm, tính tổng chi phí, cảnh báo đổi giá/hết hàng, AI gợi ý bố trí theo ngân sách (`AiModule` adapter có timeout và fallback) và chuyển thẳng từ bản thiết kế vào giỏ hàng.

### 2.3. Kênh Nhà bán hàng & Quản trị Hệ thống (Seller & Admin Portal)
- **Kênh Nhà bán hàng (`SELLER`):** Một tài khoản `CUSTOMER` có thể đăng ký mở shop kèm tài liệu xác minh `PrivateFile` để đồng thời giữ vai trò `SELLER` sau khi được `ADMIN` phê duyệt. Quản lý cửa hàng, sản phẩm, biến thể, mô hình 3D, tồn kho, mã giảm giá cấp cửa hàng, tiếp nhận đơn (chỉ thấy đơn online sau khi `PAID`), cập nhật vận chuyển thủ công, xử lý trả hàng, phản hồi đánh giá và xem báo cáo doanh thu.
- **Cổng Quản trị (`ADMIN`):** Quản lý tài khoản (khóa `LOCKED` ngắt ngay kết nối Socket.IO trong room `user:<id>`), xét duyệt cửa hàng, kiểm duyệt sản phẩm/mô hình 3D/đánh giá, quản lý danh mục & thương hiệu, cấu hình phí vận chuyển theo khu vực (`ShippingZoneRate`), tạo khuyến mãi toàn nền tảng, theo dõi thanh toán, giải quyết tranh chấp 3 bên và xem thống kê toàn sàn.

### 2.4. Vận hành, Bảo mật & Tác vụ định kỳ

- **Bảo mật:** JWT Access Token lưu in-memory + Refresh Token HttpOnly Cookie (`rendvyn_refresh_token`, `SameSite=Strict`, `Path=/api/auth` qua Next.js `rewrites` proxy — [ADR-0014](docs/dev-logs/adr/0014-refresh-token-httponly-cookie.md)) có **Token Rotation & Reuse Detection**; `IUnitOfWork` bọc giao dịch chống race condition tồn kho; `ProcessedWebhookEvent` idempotency cho Stripe webhook (`rawBody`); `PrivateFile` chỉ cấp Presigned URL ngắn hạn sau khi Backend kiểm tra quyền; Rate Limiting (`@nestjs/throttler`) + `helmet`.
- **Internal Cron Jobs** (GitHub Actions gọi định kỳ, xác thực header `x-cron-secret`):
  - `POST /api/internal/jobs/orders-autocomplete`: Tự động hoàn thành đơn `DELIVERED` sau `7 ngày`.
  - `POST /api/internal/jobs/orders-sla-timeout`: Tự hủy đơn `PENDING_CONFIRMATION` quá `48 giờ` và mở quyền tranh chấp cho `ReturnRequest` quá `3 ngày`.
  - `POST /api/internal/jobs/payments-expire`: Hết hạn giao dịch `ONLINE_SANDBOX` sau `30 phút`, hủy đơn và nhả `reservedStock`.
  - `POST /api/internal/jobs/scan-images-purge`: Đồng bộ xóa ảnh quét tạm `PURGED` sau `24 giờ` (kết hợp Cloudflare R2 Object Lifecycle Rule).

---

## 3. Kiến trúc & Công nghệ sử dụng

> Chi tiết quyết định và danh sách thư viện được phép xem tại [STACK.md](STACK.md) và thư mục [docs/dev-logs/adr/](docs/dev-logs/adr/).

| Tầng                                | Công nghệ & Thư viện                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend**                        | Next.js `16.5.3` (App Router), React `19.3.1`, TypeScript `5.9.3`, Tailwind CSS `4.3.3`, `shadcn/ui` (Radix UI), TanStack Query `5`, Axios, React Hook Form + Zod `4`, Framer Motion `15`, Lucide Icons, Day.js (`vi`), `socket.io-client`; Phase 2: `three`, `@react-three/fiber`, `@react-three/drei` ([ADR-0012](docs/dev-logs/adr/0012-frontend-3d-library.md))                                                                                                          |
| **Backend**                         | Node.js `22 LTS`, NestJS `11` (`@nestjs/cqrs`), Pragmatic Clean Architecture 4 lớp + CQRS ([ADR-0011](docs/dev-logs/adr/0011-clean-architecture-and-cqrs.md)), Prisma `6.19.3`, `class-validator`, `class-transformer`, `@nestjs/swagger`, `@nestjs/jwt`, `bcrypt`, `cookie-parser`, `helmet`, `@nestjs/throttler`, `@nestjs/schedule`, Socket.IO (`polling` + `websocket`)                                                                                                  |
| **Cơ sở dữ liệu & Cache**           | PostgreSQL (Docker local: dev `5434`, test `5433`; production: Supabase) với Full-Text Search + `pg_trgm`; Redis (tùy chọn cho cache/rate limit/BullMQ Phase 3)                                                                                                                                                                                                                                                                                                              |
| **Lưu trữ, Thanh toán, Email & AI** | Cloudinary (ảnh công khai Phase 1 `<= 5 MB`), Cloudflare R2 (2 bucket `public` `.glb`/`.gltf` & `private` `PrivateFile` + `scan-images/` TTL `24h`, fallback `STORAGE_DRIVER=local` — [ADR-0013](docs/dev-logs/adr/0013-3d-model-and-private-storage.md)), Stripe Test Mode (`COD` + `ONLINE_SANDBOX`), Mailpit local SMTP / Brevo hoặc Resend production (`nodemailer`), `AiModule` adapter có timeout & fallback ([ADR-0008](docs/dev-logs/adr/0008-ai-adapter-module.md)) |
| **DevOps, Kiểm thử & CI/CD**        | `pnpm 12.x`, Docker Compose, Jest + Supertest (DB test `5433`), `playwright-cli`, ESLint, Prettier, `gitleaks` (pre-commit hook), GitHub Actions (`secrets`, `kit`, `backend`, `frontend`, `deployments`, `cron`), Vercel (Frontend), Render (Backend)                                                                                                                                                                                                                       |

---

## 4. Cấu trúc thư mục

```text
RendVyn/
├── .github/workflows/                 # CI/CD GitHub Actions (ci, preview, deployments, cron)
├── .agents/                           # Nguồn cấu hình AI agent (rules, skills, subagents, hooks) cho Antigravity
├── .claude/                           # Sinh tự động từ .agents/ cho Claude Code (không sửa tay)
├── .githooks/                         # Pre-commit hook: gitleaks và kiểm tra đồng bộ agent
├── BE_RendVyn/                        # Backend NestJS 11 + Prisma 6 (Clean Architecture + CQRS)
│   ├── prisma/                        # schema.prisma, migrations/ và seed.ts
│   ├── src/
│   │   ├── shared/                    # DomainError, UnitOfWork, PrismaService, guards, filters, interceptors
│   │   └── modules/                   # Mỗi module gồm 4 lớp: domain/, application/, infrastructure/, presentation/
│   └── test/                          # Integration / E2E tests (Jest + Supertest trên DB test 5433)
├── FE_RendVyn/                        # Frontend Next.js 16 (App Router) + React 19 + Tailwind CSS 4
│   └── src/
│       ├── app/                       # 5 vùng route: (public), (authenticated), (customer), (seller), (admin)
│       ├── api/                       # axiosClient (refresh 401) và API services theo module
│       ├── components/                # ui/ (shadcn/ui), common/, layout/ và component theo tính năng
│       ├── constants/                 # Enum, route, role, query-keys, motion presets
│       ├── context/                   # AuthContext, ToastContext, SocketProvider
│       └── assets/styles/             # theme.css (token khớp DESIGN_SYSTEM.md)
├── docs/                              # Tài liệu nghiệp vụ, kiến trúc, DB, API spec, UI/UX, task và ADR
├── scripts/                           # setup.mjs, sync-agents.mjs, contrast.mjs và command policy
├── docker-compose.yml                 # Dịch vụ local: postgres (5434), postgres_test (5433), redis, mailpit
├── .env.example                       # Mẫu biến môi trường gốc (Docker Compose)
├── PRODUCT.md                         # Sản phẩm, vai trò, phạm vi MVP và tiêu chí nghiệm thu
├── STACK.md                           # Bản chốt công nghệ và danh sách thư viện được phép
├── DESIGN_SYSTEM.md                   # Token màu, font Be Vietnam Pro, bo góc, bóng và chuyển động
├── SETUP.md                           # Hướng dẫn cài đặt chi tiết và xử lý lỗi
├── KIT.md                             # Thứ tự sử dụng bộ khung dự án
├── AGENTS.md                          # Quy ước chung cho AI agent
└── CLAUDE.md                          # Cấu hình Claude Code (import AGENTS.md)
```

---

## 5. Hướng dẫn Cài đặt & Chạy Local

Xem bảng biến môi trường đầy đủ và hướng dẫn xử lý lỗi tại [SETUP.md](SETUP.md).

### 5.1. Yêu cầu môi trường

| Công cụ            | Phiên bản khuyến nghị                                                  |
| ------------------ | ---------------------------------------------------------------------- |
| **Node.js**        | `22.x LTS`                                                             |
| **pnpm**           | `12.x`                                                                 |
| **Docker Desktop** | Bật sẵn để chạy PostgreSQL (`5434` dev, `5433` test), Redis và Mailpit |
| **Git**            | Khuyến nghị dùng Git Bash trên Windows                                 |

### 5.2. Chuẩn bị môi trường & Docker local

```bash
# Kiểm tra công cụ, tạo file .env từ .env.example và bật git hook .githooks
node scripts/setup.mjs

# Khởi chạy dịch vụ cục bộ
docker compose up -d postgres postgres_test mailpit
```


### 5.3. Khởi chạy Backend

```bash
cd BE_RendVyn
pnpm install
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm exec prisma db seed
pnpm run start:dev
```

- API gốc: `http://localhost:4000/api`
- Swagger UI (dev): `http://localhost:4000/api/docs`
- Healthcheck: `GET http://localhost:4000/api/health`
- Mailpit UI (bắt email OTP): `http://localhost:8025`


### 5.4. Khởi chạy Frontend

```bash
cd FE_RendVyn
pnpm install
pnpm run dev
```

Ứng dụng mặc định chạy tại `http://localhost:3000`.


---

## 6. Kiểm thử, Tài liệu & Quy ước

### 6.1. Lệnh kiểm thử & chất lượng mã nguồn

```bash
# Backend (chạy trong BE_RendVyn/)
pnpm exec prisma validate
pnpm run lint
pnpm run build
pnpm test
pnpm run test:e2e

# Frontend (chạy trong FE_RendVyn/)
pnpm run lint
pnpm run build
```

Giao diện được kiểm chứng thêm bằng trình duyệt thật (`playwright-cli`) tại 4 kích thước `320px / 375px / 768px / 1280px`.


### 6.2. Tài liệu tham chiếu


| Nhóm                | Tài liệu                                                                                                                                                                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sản phẩm & Thiết kế | [PRODUCT.md](PRODUCT.md) • [STACK.md](STACK.md) • [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)                                                                                                                                             |
| Nghiệp vụ & Yêu cầu | [business-rules.md](docs/business/business-rules.md) • [enum.md](docs/business/enum.md) • [rbac-matrix.md](docs/architecture/rbac-matrix.md) • [user-stories.md](docs/requirements/user-stories.md)                                |
| Kiến trúc, DB & API | [system-architecture.md](docs/architecture/system-architecture.md) • [database-design.md](docs/database/database-design.md) • [api-spec.md](docs/api-spec/api-spec.md) • [page-map.md](docs/ui-ux/page-map.md)                     |
| Vận hành & Quản lý  | [deployment.md](docs/architecture/deployment.md) • [SETUP.md](SETUP.md) • [backlog.md](docs/task/backlog.md) • [definition-of-done.md](docs/standards/definition-of-done.md) • [adr/](docs/dev-logs/adr/) • [AGENTS.md](AGENTS.md) |

### 6.3. Quy ước nhóm

- **Nhánh & Commit:** làm việc trên `feature/<tên>`, `fix/<tên>`, `ui/<tên>`, `docs/<tên>`, `chore/<tên>`; không push trực tiếp lên `main`; commit tiếng Anh theo Conventional Commits.
- **Review & Migration:** mỗi PR cần CI xanh, đạt [definition-of-done.md](docs/standards/definition-of-done.md) và tối thiểu 1 thành viên khác duyệt; chỉ DB Lead chạy `prisma migrate deploy` trên DB chung/production.
- **Đồng bộ cấu hình agent:** chỉ sửa trong `.agents/` hoặc `scripts/agents/`, sau đó chạy `node scripts/sync-agents.mjs`.

---

## Giấy phép

  Dự án phát hành theo giấy phép **MIT License** (xem [LICENSE](LICENSE)).
