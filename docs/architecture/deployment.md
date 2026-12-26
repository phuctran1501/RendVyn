---
status: approved
updated: 2026-12-24
---

# Triển khai

Nơi chạy từng phần của hệ thống, biến môi trường theo môi trường và cách deploy theo [STACK.md](../../STACK.md). RENDVYN dùng **Vercel** cho Frontend (`FE_RendVyn/`, Next.js), **Render** cho Backend (`BE_RendVyn/`, NestJS) và **PostgreSQL** (Docker local khi dev/test; **Supabase** khi deploy), quản lý gói bằng `pnpm`.

## 1. Môi trường

| Môi trường | FE (`FE_RendVyn/`) | BE (`BE_RendVyn/`) | CSDL & Cache | URL | Deploy khi |
| --- | --- | --- | --- | --- | --- |
| **Local** | `pnpm dev` (Next.js) | `pnpm start:dev` (NestJS) | PostgreSQL + test DB riêng + Redis (tùy chọn) + Mailpit qua Docker Compose | `http://localhost:3000` (FE), `http://localhost:4000` (BE) | Chạy tay |
| **Preview** | Vercel Preview (Vercel Git Integration tự gắn cho từng nhánh/PR) | Trỏ tới BE staging/production qua `API_PROXY_TARGET` | Supabase | Tự sinh cho từng nhánh/PR trên GitHub Deployments | Mở hoặc đẩy commit lên nhánh/PR |
| **Staging** | — | Render Web Service (`BE_RendVyn`) | Supabase | `https://rendvyn.onrender.com` | Đẩy/merge lên `develop` (gắn GitHub Deployments) |
| **Production** | Vercel (`FE_RendVyn`) | Render Web Service (`BE_RendVyn`) | Supabase | FE: `https://rend-vyn.vercel.app`, BE: `https://rendvyn.onrender.com` | Đẩy/merge lên `main` |

## 2. Biến môi trường

*(Không ghi giá trị bí mật thật vào tài liệu hoặc Git. Mỗi vùng có file `.env.example` tương ứng.)*

### 2.1. Docker Compose gốc (`/.env`)

| Biến | Dùng cho | Local | Production |
| --- | --- | --- | --- |
| `POSTGRES_USER` | Tài khoản PostgreSQL local | Đặt trong `/.env` | Không dùng (dùng Managed DB) |
| `POSTGRES_PASSWORD` | Mật khẩu PostgreSQL local | Đặt trong `/.env` | Không dùng |
| `POSTGRES_DB` | Tên DB dev local | Đặt trong `/.env` | Không dùng |
| `POSTGRES_TEST_DB` | Tên DB test riêng cho Jest + Supertest | Đặt trong `/.env` | Không dùng |
| `POSTGRES_TEST_PORT` | Cổng PostgreSQL test local (`5433`) | Đặt trong `/.env` | Không dùng |
| `REDIS_PORT` | Cổng Redis local | Đặt trong `/.env` | Không dùng |
| `MAILPIT_SMTP_PORT` | Cổng nhận SMTP của Mailpit local | Đặt trong `/.env` | Không dùng |
| `MAILPIT_UI_PORT` | Cổng xem hộp thư Mailpit local | Đặt trong `/.env` | Không dùng |

### 2.2. Frontend (`FE_RendVyn/.env.local`)

| Biến | Dùng cho | Local | Production đặt ở |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL REST API mà trình duyệt gọi, cùng domain FE | `/api` | Vercel Project Settings (Production & Preview) |
| `API_PROXY_TARGET` | URL gốc BE để Next.js `rewrites` chuyển tiếp `/api/*` ([ADR-0014](../dev-logs/adr/0014-refresh-token-httponly-cookie.md)); chỉ dùng phía server, đổi giá trị phải build lại | `http://localhost:4000` | Vercel Project Settings (Production & Preview) |
| `NEXT_PUBLIC_SOCKET_URL` | URL kết nối Socket.IO (`RealtimeGateway`) | `http://localhost:4000` | Vercel Project Settings (Production & Preview) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Khóa công khai Stripe Test Mode (chỉ khi cần mount element ở FE) | Khóa test `pk_test_...` | Vercel Project Settings |

### 2.3. Backend (`BE_RendVyn/.env`) & Cron (`GitHub Secrets`)

| Biến | Dùng cho | Local | Production đặt ở |
| --- | --- | --- | --- |
| `PORT` / `NODE_ENV` | Cổng lắng nghe và chế độ chạy NestJS | `4000` / `development` | Render Environment |
| `CORS_ORIGIN` | Danh sách origin được phép (FE production + preview Vercel) | `http://localhost:3000` | Render Environment |
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL chính (Prisma pooler/app) | Docker local dev DB | Render Environment (Supabase/Neon) |
| `DIRECT_URL` | Chuỗi kết nối PostgreSQL trực tiếp cho `prisma migrate deploy` | Docker local dev DB | Render Environment / DB Lead chạy migration |
| `TEST_DATABASE_URL` | Chuỗi kết nối PostgreSQL tách riêng cho Jest + Supertest (`5433`) | Docker local test DB | Không đặt trên production |
| `REDIS_URL` | Kết nối Redis cho rate limit / cache (để trống để tắt) | Docker Redis hoặc trống | Render Environment (tùy chọn) |
| `JWT_ACCESS_SECRET` / `JWT_ACCESS_EXPIRES_IN` | Ký Access Token (`15m`) | Đặt trong `BE_RendVyn/.env` | Render Environment |
| `JWT_REFRESH_SECRET` / `JWT_REFRESH_EXPIRES_IN` | Ký Refresh Token (`7d`) | Đặt trong `BE_RendVyn/.env` | Render Environment |
| `OTP_EXPIRES_IN` | Thời hạn mã OTP email (`5m`) | `5m` | Render Environment |
| `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` | Thông tin khởi tạo tài khoản `ADMIN` qua `prisma/seed.ts` | Đặt trong `BE_RendVyn/.env` | Render Environment (chỉ dùng khi seed lần đầu, bắt buộc đổi mật khẩu mạnh) |
| `STORAGE_DRIVER` | `local` (fallback offline) hoặc `cloud` (Cloudinary + Supabase Storage S3) | `local` hoặc `cloud` | Render Environment (`cloud`) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Upload ảnh công khai Phase 1 (`<= 5 MB`) | Đặt khi test Cloudinary | Render Environment |
| `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_BUCKET`, `S3_PRIVATE_BUCKET`, `S3_PUBLIC_URL`, `S3_FORCE_PATH_STYLE`, `S3_PRESIGNED_URL_TTL_SECONDS` | Supabase Storage (S3-compatible, tách 2 bucket) theo [ADR-0015](../dev-logs/adr/0015-supabase-storage-s3-compatible.md) (`public` cho `.glb`/`.gltf`; `private` cho `PrivateFile` & `scan-images/` TTL `24h`) | Đặt khi test Supabase Storage | Render Environment |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Thanh toán Stripe Test Mode & xác minh chữ ký webhook | Khóa test `sk_test_...` / `whsec_...` | Render Environment |
| `MAIL_DRIVER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_API_KEY`, `MAIL_FROM` | Gửi email qua Mailpit (`smtp` local) hoặc Resend/Brevo (`api` deploy) | `smtp` → Mailpit | Render Environment (`api` + API key) |
| `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS` | Cấu hình adapter `AiModule` | Đặt trong `BE_RendVyn/.env` | Render Environment |
| `CRON_SECRET` | Xác thực header `x-cron-secret` cho `/api/internal/jobs/*` | Đặt trong `BE_RendVyn/.env` | Render Environment **và** GitHub Actions Secrets |
| `ORDER_AUTO_COMPLETE_DAYS`, `DISPUTE_WINDOW_DAYS`, `PAYMENT_EXPIRE_MINUTES`, `ORDER_CONFIRM_TIMEOUT_HOURS`, `RETURN_RESPONSE_TIMEOUT_DAYS`, `SCAN_IMAGE_TTL_HOURS` | Các mốc thời hạn SLA mặc định (`7d`, `3d`, `30m`, `48h`, `3d`, `24h`) | Đặt trong `BE_RendVyn/.env` | Render Environment (nếu cần ghi đè mặc định) |
| `BE_PRODUCTION_URL` | URL gốc BE để GitHub Actions Cron gọi định kỳ | Không dùng local | GitHub Actions Variables/Secrets |

## 3. Cách deploy

- **Frontend trên Vercel (`FE_RendVyn`):**
  1. Kết nối repo GitHub vào Vercel, đặt **Root Directory** là `FE_RendVyn`, cài bằng `pnpm install`, build bằng `pnpm build`.
  2. Khai báo đủ các biến ở mục 2.2 trong **Vercel Project Settings**.
- **Backend trên Render (`BE_RendVyn`):**
  1. Tạo Web Service trên Render, đặt **Root Directory** là `BE_RendVyn`.
  2. **Build Command:** `pnpm install --frozen-lockfile && pnpm exec prisma generate && pnpm build`.
  3. **Start Command:** `node dist/main.js`.
  4. Khai báo đầy đủ biến môi trường ở mục 2.3 trên Render Environment (không bật `prisma migrate deploy` tự động trong lệnh build; chỉ DB Lead chạy migration tay kèm snapshot trước khi deploy theo [database-design.md](../database/database-design.md)).
- **Cron chống ngủ & chạy job nội bộ (`.github/workflows/cron.yml`):**
  - Chạy định kỳ mỗi giờ (`0 * * * *`) gọi `GET $BE_PRODUCTION_URL/api/health` để đánh thức và kiểm tra sức khỏe BE trên Render.
  - Khi module `scheduler` (`T-25`) hoàn thành, đặt biến repo `ENABLE_INTERNAL_JOBS=true` và secret `CRON_SECRET` để workflow gọi thêm 4 endpoint `POST /api/internal/jobs/orders-autocomplete`, `/orders-sla-timeout`, `/payments-expire`, `/scan-images-purge`.

## 4. Hiện link trên GitHub

`.github/workflows/deployments.yml` gắn hai môi trường `Production` (khi push lên `main`) và `Staging` (khi push lên `develop`) vào mục **Deployments** của repo trên GitHub.

- Đặt biến repo ở **Settings > Secrets and variables > Actions > Variables**:
  - `PRODUCTION` = `https://rend-vyn.vercel.app`
  - `STAGING` = `https://rendvyn.onrender.com`
  - `BE_PRODUCTION_URL` = `https://rendvyn.onrender.com` (dùng cho `cron.yml`)
- Chỉ cần secret `RENDER_DEPLOY_HOOK` khi đã tắt tự động deploy trên Render và muốn GitHub kích hoạt deploy.

## 5. Preview cho nhánh và PR

Dự án đang dùng **Vercel Git Integration** mặc định để tự động tạo và gắn môi trường **`Preview`** cho từng nhánh/PR vào mục **Deployments** của GitHub (không cần đặt 3 secret `VERCEL_*`).

Chỉ chuyển sang `.github/workflows/preview.yml` khi muốn GitHub Actions tự comment link preview vào PR:

1. Nối repo vào Vercel như mục 3, Root Directory là `FE_RendVyn`.
2. Tắt tự tạo preview của Vercel để không deploy hai lần: **Project Settings > Git > Ignored Build Step**, chọn Custom, nhập `if [ "$VERCEL_ENV" = "preview" ]; then exit 0; else exit 1; fi`. Production trên `main` vẫn tự deploy như cũ.
3. Đặt 3 secret ở **Settings > Secrets and variables > Actions > Secrets**:

| Secret | Lấy ở đâu |
| --- | --- |
| `VERCEL_TOKEN` | Vercel > Account Settings > Tokens |
| `VERCEL_ORG_ID` | File `.vercel/project.json` sau khi chạy `vercel link` trong thư mục `FE_RendVyn`, trường `orgId` |
| `VERCEL_PROJECT_ID` | Cùng file đó, trường `projectId` |

Chưa đặt đủ 3 secret thì workflow bỏ qua, không báo lỗi. PR từ repo fork không nhận được secret nên cũng không có preview.

**API mà bản preview gọi:** lấy từ biến môi trường mục **Preview** trên Vercel (`API_PROXY_TARGET`, `NEXT_PUBLIC_SOCKET_URL`).

- Trỏ vào BE production thì mọi thao tác trên bản preview ghi vào dữ liệu thật. Chỉ chấp nhận khi đã hiểu rủi ro; tốt hơn là có BE staging riêng.
- BE phải cho phép `CORS_ORIGIN` từ tên miền preview của Vercel, dạng `https://<du-an>-<chuoi>-<team>.vercel.app`.

## 6. Sau khi deploy

- Gọi đánh thức BE trên Render trước khi kiểm thử/demo.
- Mở URL production, kiểm tra đăng nhập, giỏ hàng, thanh toán sandbox và Socket.IO bằng `playwright-cli`.
- Kiểm tra log khởi động BE không có lỗi kết nối DB/Redis/Stripe.

## Chưa chốt

- Lựa chọn dịch vụ Email HTTP API (**Resend** vs **Brevo**) cho module `mail` (`T-07`).
