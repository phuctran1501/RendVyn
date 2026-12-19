# Task #42 — [SETUP] Triển khai Vercel (FE), Render (BE), Managed PostgreSQL & GitHub Actions Cron kiểm tra production

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#42` |
| **Mã task** | `T-42` |
| **Tiêu đề** | `[SETUP] Triển khai Vercel (FE), Render (BE), Managed PostgreSQL & GitHub Actions Cron kiểm tra production` |
| **Ưu tiên** | `P1` *(đưa lên làm song song sớm để có môi trường thật kiểm thử xuyên suốt)* |
| **Vùng** | `hạ tầng` |
| **BR liên quan** | `BR-ORDER-10`, `BR-INV-04` |
| **Phụ thuộc** | `T-02` (`#2`), `T-03` (`#3`), `T-04` (`#4`), `T-05` (`#5`), `T-06` (`#6`) |
| **Người nhận** | `phuctran1501` |
| **Nhánh đề xuất** | `setup/42-deploy-vercel-render-db` |

---

## 1. Mục tiêu & Phạm vi

Task `T-42` dựng môi trường triển khai thực tế theo đúng thiết kế trong [deployment.md](../architecture/deployment.md) để cả nhóm có URL **staging/production** chạy sớm ngay từ đợt phát triển `P0`:

1. **Managed PostgreSQL** (chốt **Supabase** hoặc **Neon**), chạy `prisma migrate deploy` (chỉ **DB Lead** chạy tay, có snapshot trước khi chạy các migration sau) và `prisma db seed` lần đầu.
2. **Backend (`BE_RendVyn/`) trên Render Web Service:** chạy `node dist/main.js`, xác nhận `GET /api/health` trả `200`.
3. **Frontend (`FE_RendVyn/`) trên Vercel:** cấu hình `NEXT_PUBLIC_API_URL=/api`, `API_PROXY_TARGET=<URL Render BE>`, `NEXT_PUBLIC_SOCKET_URL=<URL Render BE>` (theo [ADR-0014](../dev-logs/adr/0014-refresh-token-httponly-cookie.md)), xác nhận `GET https://<fe-vercel-url>/api/health` đi qua `rewrites` thông suốt.
4. **GitHub Actions Deployments, Preview & Cron:**
   - Đặt `PRODUCTION_URL` cho [.github/workflows/deployments.yml](../../.github/workflows/deployments.yml).
   - *(Tùy chọn ngay trong task)* Tắt tự tạo preview trùng trên Vercel và đặt `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` để bật [.github/workflows/preview.yml](../../.github/workflows/preview.yml).
   - Chuẩn bị workflow scheduled cron (`.github/workflows/cron.yml`) kèm `CRON_SECRET` & `BE_PRODUCTION_URL` để giữ ấm Render free (`GET /api/health`) và gọi 4 endpoint `/api/internal/jobs/*` khi module `scheduler` hoàn thành.
5. **Cập nhật [deployment.md](../architecture/deployment.md):** điền URL thật, ghi rõ lựa chọn DB (**Supabase** hay **Neon**), chu kỳ Cron và bỏ các mục đã chốt khỏi phần "Chưa chốt".

### Ngoài phạm vi task này

- Chưa cấu hình thanh toán Stripe webhook thật (`T-23`), Cloudflare R2 bucket thật (`T-11`/`T-33`) hay Resend/Brevo (`T-07`) — chỉ khai báo biến môi trường khi từng module tương ứng được triển khai.
- Chưa bật `prisma migrate deploy` tự động trong lệnh build của Render (theo [database-design.md](../database/database-design.md), chỉ DB Lead chạy tay).

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và phạm vi triển khai |
| [STACK.md](../../STACK.md) | Node.js `22 LTS`, `pnpm` 12 và các nền tảng được phép |
| [SETUP.md](../../SETUP.md) | Quy ước biến môi trường, mật khẩu `ADMIN_SEED_PASSWORD` và DB Lead |
| [.env.example](../../.env.example) | Mẫu biến môi trường Docker local (đối chiếu không dùng trên production) |
| [docker-compose.yml](../../docker-compose.yml) | Ngữ cảnh dịch vụ local |
| [deployment.md](../architecture/deployment.md) | Nguồn chuẩn môi trường, bảng env, hướng dẫn Vercel/Render/Preview/Cron |
| [database-design.md](../database/database-design.md) | Quy tắc chạy migration an toàn (`DIRECT_URL`, chỉ DB Lead, cấm reset/db push) |
| [infra.md](../api-spec/modules/infra.md) | Contract `GET /api/health` và 4 endpoint cron `/api/internal/jobs/*` |
| [0009-deployment-vercel-and-render.md](../dev-logs/adr/0009-deployment-vercel-and-render.md) | Quyết định deploy Vercel + Render + external cron GitHub Actions |
| [0013-3d-model-and-private-storage.md](../dev-logs/adr/0013-3d-model-and-private-storage.md) | Ngữ cảnh Cloudflare R2 2 bucket cho các task sau |
| [0014-refresh-token-httponly-cookie.md](../dev-logs/adr/0014-refresh-token-httponly-cookie.md) | Quy tắc `API_PROXY_TARGET` và kiểm tra proxy `/api/*` |
| [ci.yml](../../.github/workflows/ci.yml) | CI chính đảm bảo build xanh trước khi deploy |
| [preview.yml](../../.github/workflows/preview.yml) | Workflow preview FE cho mỗi PR |
| [deployments.yml](../../.github/workflows/deployments.yml) | Workflow gắn môi trường `Production` vào mục Deployments GitHub |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành PR |
| [backlog.md](backlog.md) | Thứ tự phụ thuộc với `T-06`, `T-07`, `T-23`, `T-25` |

---

## 3. Quyết định cần chốt & Bảng biến môi trường

### 3.1. Cần người dùng chốt trước khi thao tác

1. **Managed PostgreSQL:** **Supabase** hay **Neon**? *(Khuyến nghị: chọn dịch vụ có region gần Việt Nam như Singapore `ap-southeast-1`, tách riêng connection pooler cho `DATABASE_URL` và direct connection cho `DIRECT_URL`.)*
2. **Dịch vụ Email HTTP API (cho `T-07` sau này):** **Resend** hay **Brevo**? *(Chưa bắt buộc ở `T-42`, có thể ghi tạm hoặc chốt sau.)*
3. **Chu kỳ GitHub Actions Cron:** chạy mỗi `10–15 phút` để giữ ấm `GET /api/health` (lưu ý giới hạn phút GitHub Actions private repo) hoặc mỗi `30–60 phút` cho các job `/api/internal/jobs/*`.

### 3.2. Biến môi trường cần đặt (không commit giá trị thật lên Git)

| Nơi đặt | Biến | Giá trị / Ghi chú |
| --- | --- | --- |
| **Render (`BE_RendVyn`)** | `NODE_ENV` | `production` |
| | `PORT` | Render tự cấp (hoặc `4000`) |
| | `CORS_ORIGIN` | Domain Vercel production (và pattern preview nếu dùng) — cập nhật sau Bước 3 |
| | `DATABASE_URL` | Connection string pooler/app từ Supabase/Neon |
| | `DIRECT_URL` | Connection string trực tiếp (dùng khi DB Lead chạy migration) |
| | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Chuỗi ngẫu nhiên mạnh (`crypto.randomBytes(48)`) — chuẩn bị sẵn cho `T-07` |
| | `CRON_SECRET` | Chuỗi ngẫu nhiên mạnh, **khớp 100%** với secret trên GitHub Actions |
| | `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD` | Chỉ dùng khi DB Lead seed lần đầu; dùng mật khẩu mạnh, khác local |
| | `STORAGE_DRIVER` | `local` tạm ở đợt đầu (đổi sang `cloudinary`/`r2` khi tới `T-11`/`T-33`) |
| **Vercel (`FE_RendVyn`, cả Production & Preview)** | `NEXT_PUBLIC_API_URL` | `/api` |
| | `API_PROXY_TARGET` | `https://<ten-service>.onrender.com` *(đổi giá trị phải build lại)* |
| | `NEXT_PUBLIC_SOCKET_URL` | `https://<ten-service>.onrender.com` |
| **GitHub Actions Variables** | `PRODUCTION_URL` | `https://<ten-du-an>.vercel.app` (dùng cho `deployments.yml`) |
| | `BE_PRODUCTION_URL` | `https://<ten-service>.onrender.com` (dùng cho cron) |
| **GitHub Actions Secrets** | `CRON_SECRET` | Trùng giá trị `CRON_SECRET` trên Render |
| | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Chỉ cần khi bật `preview.yml` (lấy từ Vercel & `vercel link`) |

---

## 4. Các bước thực hiện chi tiết (theo thứ tự không bị vòng lặp)

### Bước 1 — Tạo Managed PostgreSQL & migrate/seed lần đầu (DB Lead thực hiện)

1. Tạo project trên **Supabase** hoặc **Neon** (chọn region gần nhất, ví dụ Singapore).
2. Lưu `DATABASE_URL` (app/pooler) và `DIRECT_URL` (direct).
3. Chạy trên máy DB Lead (không commit `.env`, **tuyệt đối không** dùng `prisma migrate reset` hay `db push`):

```bash
cd BE_RendVyn
# Truyền DATABASE_URL & DIRECT_URL của DB production khi chạy (tránh ghi đè .env local)
DIRECT_URL="<direct-url>" DATABASE_URL="<pooler-url>" pnpm exec prisma migrate deploy
DIRECT_URL="<direct-url>" DATABASE_URL="<pooler-url>" ADMIN_SEED_EMAIL="<email>" ADMIN_SEED_PASSWORD="<strong-password>" pnpm exec prisma db seed
cd ..
```

### Bước 2 — Triển khai `BE_RendVyn` lên Render

1. Tạo **Web Service** mới, nối repo `phuctran1501/RendVyn`, chọn nhánh `main` (hoặc tạm `develop` khi đang thử nghiệm, chốt lại `main` sau).
2. Đặt cấu hình:
   - **Root Directory:** `BE_RendVyn`
   - **Runtime / Node Version:** `22`
   - **Build Command:** `pnpm install --frozen-lockfile && pnpm exec prisma generate && pnpm build`
   - **Start Command:** `node dist/main.js`
   - **Health Check Path:** `/api/health`
3. Khai báo các biến ở Mục 3.2 (tạm để `CORS_ORIGIN=http://localhost:3000`, sẽ cập nhật lại sau Bước 3).
4. Kiểm chứng Render deploy xong và trả `200 OK` tại `https://<be-render-url>/api/health`.

### Bước 3 — Triển khai `FE_RendVyn` lên Vercel

1. Import repo `phuctran1501/RendVyn` vào Vercel, đặt **Root Directory** là `FE_RendVyn`.
2. Cài đặt bằng `pnpm install`, build bằng `pnpm build`.
3. Khai báo `NEXT_PUBLIC_API_URL`, `API_PROXY_TARGET`, `NEXT_PUBLIC_SOCKET_URL` cho cả **Production** và **Preview** (xem Mục 3.2).
4. *(Nếu bật `preview.yml`)* Vào **Project Settings > Git > Ignored Build Step**, chọn Custom, nhập:
   ```bash
   if [ "$VERCEL_ENV" = "preview" ]; then exit 0; else exit 1; fi
   ```
   để Vercel không deploy preview trùng với GitHub Actions.
5. Deploy xong, **quay lại Render cập nhật `CORS_ORIGIN`** thành URL Vercel production thực tế (`https://<fe-vercel-url>`).

### Bước 4 — Cấu hình GitHub Actions Deployments & Cron

1. Vào **GitHub > Settings > Secrets and variables > Actions**:
   - **Variables:** đặt `PRODUCTION_URL`, `BE_PRODUCTION_URL`.
   - **Secrets:** đặt `CRON_SECRET` (và `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` nếu bật `preview.yml`).
2. *(Nếu tạo `.github/workflows/cron.yml`)* Xin phép trước khi tạo file workflow mới. Ở đợt đầu khi module `scheduler` (`T-25`) chưa deploy, cron chỉ ping `GET $BE_PRODUCTION_URL/api/health` để kiểm tra sống; 4 job `POST /api/internal/jobs/*` (`orders-autocomplete`, `orders-sla-timeout`, `payments-expire`, `scan-images-purge`) kèm header `x-cron-secret: $CRON_SECRET` sẽ bật ngay khi `T-25` lên production.

### Bước 5 — Cập nhật `docs/architecture/deployment.md` & tạo PR

1. Tạo nhánh `setup/42-deploy-vercel-render-db` từ `develop`.
2. Điền URL thật (FE Vercel, BE Render), nhà cung cấp DB đã chọn (**Supabase** / **Neon**) và chu kỳ cron vào [deployment.md](../architecture/deployment.md).
3. **Không** điền bất kỳ mật khẩu, token hay connection string thật nào vào tài liệu.

---

## 5. Lệnh kiểm chứng (Git Bash)

```bash
# 1. Kiểm tra BE sống trực tiếp trên Render
curl -i "https://<be-render-url>/api/health"

# 2. Kiểm tra Next.js rewrites trên Vercel chuyển tiếp /api/* đúng sang Render (ADR-0014)
curl -i "https://<fe-vercel-url>/api/health"

# 3. Quét bí mật trước khi mở PR
gitleaks dir docs/architecture/deployment.md --config .gitleaks.toml --redact --no-banner
gitleaks dir .github --config .gitleaks.toml --redact --no-banner

# 4. Kiểm tra đồng bộ agent và design system
node scripts/sync-agents.mjs --check
node scripts/design/contrast.mjs --if-approved
```

Kiểm chứng giao diện production bằng **`playwright-cli`**: mở `https://<fe-vercel-url>`, kiểm tra trang `/`, `/login`, `/products`, đảm bảo console không có lỗi CORS/404 bất ngờ và không tràn ngang ở `320px`.

---

## 6. Tiêu chí hoàn thành (Checklist)

- [ ] Managed PostgreSQL (**Supabase** hoặc **Neon**) đã tạo, `prisma migrate deploy` và `prisma db seed` chạy thành công lần đầu bởi DB Lead.
- [ ] `BE_RendVyn` chạy ổn định trên Render, `GET https://<be-render-url>/api/health` trả `200` với envelope chuẩn.
- [ ] `FE_RendVyn` chạy ổn định trên Vercel, `GET https://<fe-vercel-url>/api/health` trả `200` qua `rewrites` (`ADR-0014`).
- [ ] `CORS_ORIGIN` trên Render đã khớp URL Vercel production; không lộ bí mật/URL nội bộ nhạy cảm trong Git.
- [ ] Đã đặt `PRODUCTION_URL`, `BE_PRODUCTION_URL`, `CRON_SECRET` trên GitHub Actions (và `VERCEL_*` nếu bật `preview.yml`).
- [ ] `.github/workflows/cron.yml` (nếu tạo) đã qua `gitleaks` và kiểm tra gọi thử thành công (không làm lỗi CI khi endpoint `scheduler` chưa sẵn sàng).
- [ ] [deployment.md](../architecture/deployment.md) đã cập nhật URL thật và lựa chọn DB/cron.
- [ ] Đã kiểm tra bằng `playwright-cli` trên URL production và `gitleaks` báo `no leaks found`.
- [ ] Đã chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md).
- [ ] Có ít nhất 1 thành viên khác review và duyệt PR trước khi merge.
