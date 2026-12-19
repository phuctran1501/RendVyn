# Hướng dẫn cài đặt và vận hành

Cách dựng môi trường để chạy dự án và làm việc với AI agent. Mục nào còn `_Chưa điền._` thì điền khi dự án có code thật.

## Khởi chạy nhanh (cho thành viên mới)

Các bước rút gọn chạy trong **Git Bash** (chi tiết Issue `#1` xem tại [task-#1.md](docs/task/task-#1.md)):

```bash
# 1. Lấy code mới nhất (chọn lệnh phù hợp)
git clone <repo-url> && cd RendVyn
# hoặc nếu đã clone sẵn:
git checkout main && git pull origin main

# 2. Kiểm tra công cụ, tạo /.env từ .env.example và gắn git hook .githooks
node scripts/setup.mjs

# 3. Bật Docker Desktop trước, sau đó khởi chạy cụm dịch vụ local
docker compose up -d postgres postgres_test mailpit

# 4. Kiểm tra nhanh container, hook và hộp thư Mailpit (http://localhost:8025)
docker compose ps
git config core.hooksPath
```

5. Khi repo đã có `BE_RendVyn/` và `FE_RendVyn/` (từ `T-02`–`T-04`): bổ sung biến vào `BE_RendVyn/.env` và `FE_RendVyn/.env.local` từ file `.env.example` riêng của từng thư mục, sau đó cài gói bằng `pnpm install`, chạy `prisma migrate dev` và khởi động dev theo Mục 5–6.

## 1. Yêu cầu

| Công cụ        | Kiểm tra                   | Bắt buộc | Dùng cho                                                     |
| -------------- | -------------------------- | :------: | ------------------------------------------------------------ |
| Git            | `git --version`            |    ✓     |                                                              |
| Node.js        | `node --version`           |    ✓     | `22 LTS` theo `STACK.md`                                     |
| pnpm           | `pnpm --version`           |    ✓     | Quản lý gói cho `BE_RendVyn` và `FE_RendVyn` theo `STACK.md` |
| gitleaks       | `gitleaks version`         |  Nên có  | Hook pre-commit chặn commit lộ bí mật                        |
| graphify       | `graphify --help`          |  Nên có  | Agent tra cứu code bằng đồ thị                               |
| playwright-cli | `playwright-cli --version` |  Nên có  | Agent mở trình duyệt thật để kiểm tra giao diện              |
| GitHub CLI     | `gh --version`             |          | Tạo repo từ template, tạo PR                                 |
| Docker Desktop | `docker compose version`   |          | Chạy dịch vụ local bằng Docker Compose                       |

Chạy `node scripts/setup.mjs` để kiểm tra tất cả trong một lần.

## 2. Lấy mã nguồn

Dự án mới tạo từ template:

```bash
gh repo create <ten-du-an> --private --template NamIvsb02/project-template --clone
cd <ten-du-an>
```

Dự án đã có:

```bash
git clone <repo-url>
cd <ten-repo>
```

## 3. Chuẩn bị môi trường

```bash
node scripts/setup.mjs
```

Script này:

1. Kiểm tra công cụ ở mục 1.
2. Tạo `.env` từ `.env.example` ở thư mục gốc và mọi thư mục `FE_*`, `BE_*` nếu chưa có. Không ghi đè `.env` đã có.
3. Bật hook pre-commit trong `.githooks/`: quét bí mật bằng gitleaks và kiểm tra `.claude/` khớp `.agents/`.
4. In các lệnh còn lại cần tự chạy, ví dụ `npm install` trong từng thư mục.

Thêm `--dry-run` để xem trước mà không ghi gì.

## 4. Biến môi trường

<!-- Mỗi thư mục FE_* và BE_* có .env.example riêng. Liệt kê từng nhóm biến: tên, bắt buộc hay không, lấy giá trị ở đâu. Không ghi giá trị thật vào file này. -->

`/.env.example` chỉ chứa nhóm biến Docker Compose gốc; các biến riêng của Backend và Frontend được cấu hình theo từng bước tại `BE_RendVyn/.env.example` (`T-02`) và `FE_RendVyn/.env.example` (`T-04`). Nhóm 3 người giữ riêng 3 file trên máy (`/.env`, `BE_RendVyn/.env`, `FE_RendVyn/.env.local`, không commit lên Git):

| Nhóm              | File                    | Biến chính                                                                                                                                                                        |   Bắt buộc?   | Ghi chú / Nguồn lấy                                                                                          |
| ----------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-----------: | ------------------------------------------------------------------------------------------------------------ |
| Docker local      | `/.env`                 | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`, `POSTGRES_TEST_DB`, `POSTGRES_TEST_PORT`, `REDIS_PORT`, `MAILPIT_SMTP_PORT`, `MAILPIT_UI_PORT`              |  Có (local)   | Dùng giá trị mẫu từ [.env.example](.env.example) cho dev/test (`POSTGRES_PORT=5434` tránh trùng cổng `5432`) |
| Backend Core & DB | `BE_RendVyn/.env`       | `NODE_ENV`, `PORT`, `CORS_ORIGIN`, `DATABASE_URL`, `DIRECT_URL`, `TEST_DATABASE_URL`                                                                                              |      Có       | Dev cổng `5434` (theo `POSTGRES_PORT`), Test cổng `5433`                                                     |
| Auth JWT & OTP    | `BE_RendVyn/.env`       | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `OTP_EXPIRES_IN`                                                                    |      Có       | Tự sinh chuỗi ngẫu nhiên bằng `crypto.randomBytes(48)`                                                       |
| Seed Admin        | `BE_RendVyn/.env`       | `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`                                                                                                                                         | Có (khi seed) | Dùng tạo tài khoản `ADMIN` ban đầu qua `prisma/seed.ts`                                                      |
| Redis             | `BE_RendVyn/.env`       | `REDIS_URL`                                                                                                                                                                       |   Tùy chọn    | Để trống để fallback in-memory khi dev                                                                       |
| Storage           | `BE_RendVyn/.env`       | `STORAGE_DRIVER`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`                                                                                          |      Có       | Đặt `STORAGE_DRIVER=local` khi dev offline; Cloudinary cho staging/prod                                      |
| Stripe Sandbox    | `BE_RendVyn/.env`       | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`                                                                                                                                      |      Có       | Lấy key Test Mode từ Stripe Dashboard (`sk_test_...`, `whsec_...`)                                           |
| Mail              | `BE_RendVyn/.env`       | `MAIL_DRIVER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_API_KEY`, `MAIL_FROM`                                                                                                              |      Có       | Local dùng `MAIL_DRIVER=smtp` trỏ Mailpit (`1025`); prod dùng Resend/Brevo                                   |
| AI Adapter        | `BE_RendVyn/.env`       | `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS`                                                                                                                          |   Phase 2–3   | Phase 1 có thể để trống/mock theo `BR-AI-05`                                                                 |
| Cron & SLA        | `BE_RendVyn/.env`       | `CRON_SECRET`, `ORDER_AUTO_COMPLETE_DAYS`, `DISPUTE_WINDOW_DAYS`, `PAYMENT_EXPIRE_MINUTES`, `ORDER_CONFIRM_TIMEOUT_HOURS`, `RETURN_RESPONSE_TIMEOUT_DAYS`, `SCAN_IMAGE_TTL_HOURS` |      Có       | Giá trị SLA mặc định: `7d`, `3d`, `30m`, `48h`, `3d`, `24h`                                                  |
| Frontend          | `FE_RendVyn/.env.local` | `NEXT_PUBLIC_API_URL`, `API_PROXY_TARGET`, `NEXT_PUBLIC_SOCKET_URL`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`                                                                                             |      Có       | Local: `/api`, `http://localhost:4000`, `http://localhost:4000` (`ADR-0014`)                                         |

## 5. Cơ sở dữ liệu

- **Local từng máy (nhóm 3 người):** Mỗi thành viên chạy Docker PostgreSQL riêng (DB dev cổng `5434`, DB test riêng cổng `5433` cho Jest + Supertest) theo `docker-compose.yml`.
- **Quyền chạy migration:** Mọi thành viên tự chạy `prisma migrate dev` trên máy local khi làm task `[DB]`; chỉ **1 người giữ vai trò DB Lead** được chạy `prisma migrate deploy` trên DB chung/production sau khi PR schema được duyệt. Cấm `prisma migrate reset` và `db push` trên DB dùng chung (chi tiết ở [database-design.md](docs/database/database-design.md)).
- **Lệnh thao tác Prisma (chạy trong `BE_RendVyn/`):**

```bash
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm exec prisma db seed
```

- **Tài khoản mẫu sau khi seed:** `prisma/seed.ts` tạo tài khoản `ADMIN` đọc từ `ADMIN_SEED_EMAIL` và `ADMIN_SEED_PASSWORD` trong `BE_RendVyn/.env` (cùng dữ liệu danh mục/thương hiệu cơ bản cho dev).

## 6. Chạy dự án

Quản lý gói bằng `pnpm` trên Node.js `22 LTS` (chi tiết quy ước ở [STACK.md](STACK.md)).

| Phần                          | Thư mục & Lệnh chạy (dev)                             | Địa chỉ & Kiểm tra nhanh                                                                 |
| ----------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Backend (NestJS + CQRS)       | `cd BE_RendVyn && pnpm install && pnpm run start:dev` | `http://localhost:4000/api` (Swagger dev: `/api/docs`, kiểm tra sống: `GET /api/health`) |
| Frontend (Next.js App Router) | `cd FE_RendVyn && pnpm install && pnpm run dev`       | `http://localhost:3000`                                                                  |

## 7. Docker

`docker-compose.yml` ở thư mục gốc có sẵn PostgreSQL, Redis và Mailpit để chạy local khi không dùng DB dùng chung.

```bash
docker compose up -d postgres postgres_test mailpit
docker compose ps
docker compose down
```

Mailpit có giao diện xem thư ở `http://localhost:8025`. `docker compose down -v` xóa cả dữ liệu, agent phải hỏi trước khi chạy.

## 8. Kiểm thử

Lệnh và tiêu chí xem `.agents/rules/testing.md`. Trước khi tạo PR, chạy skill `/done-check` để rà theo [Definition of Done](docs/standards/definition-of-done.md).

## 9. AI agent

Nguồn cấu hình agent nằm trong `.agents/`. Thứ tự dùng skill ở `KIT.md`.

**Antigravity**

- Đọc trực tiếp `AGENTS.md`, `.agents/rules`, `.agents/skills`, `.agents/agents`, `.agents/hooks.json`.
- Hook `guard-command.mjs` chạy trước mỗi lệnh và mỗi lần đọc ghi file: chặn lệnh nguy hiểm, bắt hỏi lại khi cài package, migration, commit, push, đọc `.env`. Cần Node.js trên máy.
- Vào Settings > Projects, đặt Permission Preset là **Request Review** cho repo này.

**Claude Code**

- Đọc `CLAUDE.md`, file này import `AGENTS.md`.
- `.claude/` sinh từ `.agents/` bằng `node scripts/sync-agents.mjs`. Không sửa tay.
- Quyền trong `.claude/settings.json` sinh từ `scripts/agents/command-policy.json`. Thiết lập riêng trên máy đặt trong `.claude/settings.local.json`.

**Sửa cấu hình agent:** sửa trong `.agents/` hoặc `scripts/agents/`, chạy `node scripts/sync-agents.mjs`, commit cả hai thư mục. Hook pre-commit và CI chặn nếu quên đồng bộ.

## 10. Lỗi thường gặp

| Hiện tượng                                                     | Nguyên nhân                                                   | Cách xử lý                                                                                                          |
| -------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Commit bị chặn với thông báo `.claude lệch với .agents`        | Sửa `.agents/` mà chưa đồng bộ, hoặc sửa tay `.claude/`       | `node scripts/sync-agents.mjs` rồi commit lại                                                                       |
| Commit bị chặn vì gitleaks                                     | Có chuỗi giống bí mật trong phần sắp commit                   | Gỡ bí mật khỏi file. Giá trị giả thì thêm vào `stopwords` trong `.gitleaks.toml`                                    |
| Hook pre-commit không chạy                                     | Chưa chạy `setup.mjs`, hoặc thư mục chưa là repo git          | `node scripts/setup.mjs` sau khi `git init`                                                                         |
| Antigravity không hỏi trước khi chạy `npm install`             | Hook không chạy được: thiếu Node.js hoặc sai thư mục làm việc | Kiểm tra `node --version`, mở đúng thư mục gốc repo trong Antigravity                                               |
| Rule không có tác dụng trong Antigravity                       | Frontmatter sai, Antigravity bỏ qua rule mà không báo         | Kiểm tra `trigger` là `always_on`, `model_decision`, `glob` hoặc `manual`; `globs` là chuỗi phân cách bằng dấu phẩy |
| CI báo đỏ ở bước tương phản                                    | `DESIGN_SYSTEM.md` đã `approved` nhưng có cặp màu dưới 4.5:1  | `node scripts/design/contrast.mjs`, chỉnh màu `*-strong`                                                            |
| `docker compose up` báo lỗi pipe / daemon not running          | Docker Desktop trên Windows chưa khởi động xong               | Mở Docker Desktop, chờ engine chạy ổn định rồi chạy lại                                                             |
| Lỗi `ports are not available` (`5432`, `5433`, `1025`, `8025`) | Máy đã cài sẵn PostgreSQL hoặc dịch vụ khác chiếm cổng        | Tắt service chiếm cổng trên Windows hoặc đổi cổng tương ứng trong `/.env`                                           |

<!-- Thêm lỗi riêng của dự án khi gặp. -->
