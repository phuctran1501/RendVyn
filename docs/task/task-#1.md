# Task #1 — [SETUP] Chạy Docker local (postgres, postgres_test, mailpit) & cấu hình .env mẫu

| Thuộc tính          | Giá trị                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| **Issue**           | `#1`                                                                               |
| **Mã task**         | `T-01`                                                                             |
| **Tiêu đề**         | `[SETUP] Chạy Docker local (postgres, postgres_test, mailpit) & cấu hình .env mẫu` |
| **Ưu tiên**         | `P0`                                                                               |
| **Vùng**            | `hạ tầng`                                                                          |
| **Nhánh đề xuất**   | `chore/1-setup-local-docker-env`                                                   |
| **Phạm vi áp dụng** | Cả 3 thành viên Fullstack trên máy local                                           |

---

## 1. Mục tiêu & Phạm vi

Task `T-01` chuẩn bị môi trường phát triển cục bộ đồng bộ cho cả 3 máy trước khi bắt đầu khởi tạo mã nguồn (`T-02` → `T-06`):

- Kiểm tra công cụ bắt buộc trên máy (Git, Node.js 22 LTS, `pnpm`, Docker Desktop, `gitleaks`, `gh`).
- Kích hoạt git hook trong `.githooks/` để chặn commit lộ bí mật và lệch cấu hình `.claude/` với `.agents/`.
- Cấu hình file env mẫu [.env.example](../../.env.example)
- Tạo file `/.env` cục bộ từ [.env.example](../../.env.example) (không ghi đè file đã có, không commit lên Git).
- Khởi chạy cụm dịch vụ Docker local gồm `postgres`, `postgres_test` và `mailpit` từ [docker-compose.yml](../../docker-compose.yml).

**Ngoài phạm vi task này:** Không khởi tạo thư mục `BE_RendVyn/` (`T-02`), chưa chạy `prisma migrate` (`T-03`) và chưa khởi tạo `FE_RendVyn/` (`T-04`).

---

## 2. Tài liệu tham chiếu

| Tài liệu                                                    | Vai trò trong task                                                          |
| ----------------------------------------------------------- | --------------------------------------------------------------------------- |
| [PRODUCT.md](../../PRODUCT.md)                              | Bối cảnh sản phẩm, tính chất dự án và quy mô nhóm 3 thành viên Fullstack    |
| [STACK.md](../../STACK.md)                                  | Chuẩn Node.js 22 LTS, `pnpm`, PostgreSQL và các dịch vụ phụ trợ             |
| [SETUP.md](../../SETUP.md)                                  | Hướng dẫn chạy `scripts/setup.mjs`, tách biến môi trường và lệnh Docker     |
| [.env.example](../../.env.example)                          | Danh sách đầy đủ biến mẫu cho Docker gốc, Backend và Frontend               |
| [docker-compose.yml](../../docker-compose.yml)              | Định nghĩa 4 container `postgres`, `postgres_test`, `redis`, `mailpit`      |
| [deployment.md](../architecture/deployment.md)              | Bảng biến môi trường theo môi trường Local / Preview / Production           |
| [ci.yml](../../.github/workflows/ci.yml)                    | Pipeline kiểm tra bí mật (`gitleaks`), đồng bộ agent, tương phản màu và app |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành trước khi đóng task / duyệt PR                          |
| [backlog.md](backlog.md)                                    | Thứ tự phụ thuộc với các task `T-02` → `T-06`                               |

---

## 3. Yêu cầu công cụ trên máy

Chạy các lệnh kiểm tra sau trong **Git Bash** trên Windows:

| Công cụ           | Mức độ   | Phiên bản / Ghi chú                                                                | Lệnh kiểm tra (Git Bash)   |
| ----------------- | -------- | ---------------------------------------------------------------------------------- | -------------------------- |
| Git               | Bắt buộc | Quản lý mã nguồn & hook `.githooks/`                                               | `git --version`            |
| Node.js           | Bắt buộc | `22 LTS` (theo `STACK.md` & CI; lưu ý `setup.mjs` mặc định chỉ báo lỗi khi `< 20`) | `node --version`           |
| pnpm              | Bắt buộc | Khớp CI (`.github/workflows/ci.yml` dùng `pnpm` v10, `STACK.md` chốt `pnpm`)       | `pnpm --version`           |
| Docker Desktop    | Bắt buộc | Đang mở Docker Engine + `docker compose`                                           | `docker compose version`   |
| gitleaks          | Nên có   | Hook `pre-commit` dùng để quét bí mật trước khi commit                             | `gitleaks version`         |
| GitHub CLI (`gh`) | Nên có   | Tạo PR và nhận/cập nhật issue                                                      | `gh --version`             |
| playwright-cli    | Nên có   | Kiểm thử UI ở `T-32`, `T-41` (`npm install -g @playwright/cli`)                    | `playwright-cli --version` |
| graphify          | Nên có   | Hỗ trợ agent tra cứu đồ thị mã nguồn                                               | `graphify --help`          |

---

## 4. Các bước thực hiện chi tiết (Git Bash)

### Bước 1: Đồng bộ nhánh `main`

- Nếu chỉ chạy thiết lập môi trường trên máy cá nhân (không sửa file được Git theo dõi), kéo mới nhất từ `main`:

```bash
git checkout main
git pull origin main
```

- Nếu có cập nhật file cấu hình/tài liệu để mở PR cho issue `#1`, tạo nhánh riêng theo quy ước (không làm trực tiếp trên `main`):

```bash
git checkout -b chore/1-setup-local-docker-env
```

### Bước 2: Chạy script chuẩn bị môi trường `scripts/setup.mjs`

1. Chạy thử để xem trước các bước script sẽ làm (không ghi file):

```bash
node scripts/setup.mjs --dry-run
```

2. Chạy chính thức để kiểm tra công cụ, tạo `/.env` từ `.env.example` (nếu chưa có) và trỏ `git config core.hooksPath` về `.githooks`:

```bash
node scripts/setup.mjs
```

3. Trong **Antigravity**, vào **Settings > Projects**, đặt **Permission Preset** là **Request Review** cho repo `RendVyn`.

### Bước 3: Kiểm tra cấu hình `/.env` & nguyên tắc tách biến sau này

File `/.env` ở thư mục gốc dùng trực tiếp cho `docker compose`. Kiểm tra 9 biến Docker Compose gốc đã có từ [.env.example](../../.env.example):

| Biến                 | Giá trị mẫu trong `.env.example` | Công dụng                                                                                               |
| -------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `POSTGRES_USER`      | `postgres`                       | Tên đăng nhập PostgreSQL dev & test                                                                     |
| `POSTGRES_PASSWORD`  | `changeme`                       | Mật khẩu PostgreSQL local (chỉ dùng cho môi trường dev/test cục bộ)                                     |
| `POSTGRES_DB`        | `rendvyn_dev`                    | Tên CSDL dev (`postgres`)                                                                               |
| `POSTGRES_PORT`      | `5434`                           | Cổng host ánh xạ sang DB dev (dùng `5434` để tránh trùng cổng `5432` nếu máy cài sẵn PostgreSQL trên Windows) |
| `POSTGRES_TEST_DB`   | `rendvyn_test`                   | Tên CSDL test (`postgres_test`, cổng `5433`)                                                            |
| `POSTGRES_TEST_PORT` | `5433`                           | Cổng host ánh xạ sang DB test                                                                           |
| `REDIS_PORT`         | `6379`                           | Cổng host ánh xạ sang Redis (tùy chọn)                                                                  |
| `MAILPIT_SMTP_PORT`  | `1025`                           | Cổng SMTP nhận email thử nghiệm                                                                         |
| `MAILPIT_UI_PORT`    | `8025`                           | Cổng giao diện web xem email Mailpit                                                                    |

**Lưu ý bảo mật và cách dùng cho `T-02` / `T-04`:**

- Nhóm 3 người giữ riêng file `.env` trên máy mình; kiểm tra bằng `git status` để chắc chắn `.env` **không** nằm trong danh sách theo dõi của Git.
- Không dùng giá trị giả như `your_jwt_access_secret_here` cho cấu hình thật sau này. Khi dựng `BE_RendVyn/.env` (`T-02`), sinh chuỗi ngẫu nhiên cho `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` và `CRON_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

- Các biến riêng của Backend và Frontend sẽ được cấu hình từng bước ở `BE_RendVyn/.env.example` (`T-02`) và `FE_RendVyn/.env.example` (`T-04`) (chỉ để biến `NEXT_PUBLIC_*` ở Frontend, không đặt bí mật).

### Bước 4: Khởi chạy cụm dịch vụ Docker local

Mở **Docker Desktop**, chờ engine sẵn sàng rồi bật 3 dịch vụ bắt buộc cho dev và test:

```bash
docker compose up -d postgres postgres_test mailpit
```

_(Nếu cần test Redis thay vì fallback in-memory, bật thêm `redis`: `docker compose up -d postgres postgres_test mailpit redis`.)_

| Service              | Image                    | Cổng Host → Container                          | Lưu trữ dữ liệu                 | Mục đích                                                    |
| -------------------- | ------------------------ | ---------------------------------------------- | ------------------------------- | ----------------------------------------------------------- |
| `postgres`           | `postgres:16-alpine`     | `127.0.0.1:${POSTGRES_PORT}` (`5434`) → `5432` | Volume `postgres_data`          | CSDL dev (`rendvyn_dev`)                                    |
| `postgres_test`      | `postgres:16-alpine`     | `127.0.0.1:5433` → `5432`                      | `tmpfs` (xóa khi tắt container) | CSDL chạy Jest + Supertest (`rendvyn_test`)                 |
| `mailpit`            | `axllent/mailpit:latest` | `127.0.0.1:1025` (SMTP), `127.0.0.1:8025` (UI) | RAM / container                 | Bắt email OTP & thông báo khi dev (`http://localhost:8025`) |
| `redis` _(tùy chọn)_ | `redis:7-alpine`         | `127.0.0.1:6379` → `6379`                      | Không lưu đĩa (`--save ""`)     | Cache & rate limit khi không dùng in-memory                 |

- Dừng dịch vụ khi không làm việc: `docker compose down`.
- **Cảnh báo:** `docker compose down -v` xóa sạch dữ liệu trong volume `postgres_data`; luôn cân nhắc/hỏi trước khi chạy.

### Bước 5: Kiểm chứng thực tế trên máy local

Chạy toàn bộ các lệnh kiểm tra sau trong Git Bash:

```bash
# 1. Trạng thái container (postgres & postgres_test phải healthy, mailpit Up)
docker compose ps

# 2. Kiểm tra PostgreSQL dev và test sẵn sàng nhận kết nối
docker compose exec postgres pg_isready -U postgres -d rendvyn_dev
docker compose exec postgres_test pg_isready -U postgres -d rendvyn_test

# 3. Kiểm tra giao diện Mailpit phản hồi HTTP 200
curl -I http://localhost:8025

# 4. Kiểm tra git hook đã trỏ về .githooks
git config core.hooksPath

# 5. Kiểm tra đồng bộ agent, tương phản design system & không lộ bí mật
node scripts/sync-agents.mjs --check
node scripts/design/contrast.mjs --if-approved
gitleaks detect --config .gitleaks.toml --no-git
```

---

## 5. Lưu ý & Xử lý lỗi thường gặp

| Hiện tượng                                                                     | Nguyên nhân                                                            | Cách xử lý                                                                                                                       |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `docker compose up` báo lỗi pipe / daemon not running                          | Docker Desktop trên Windows chưa khởi động xong                        | Mở Docker Desktop, chờ biểu tượng cá voi ổn định rồi chạy lại                                                                    |
| Lỗi `ports are not available` ở cổng `5432`, `5433`, `1025` hoặc `8025`        | Máy đang cài sẵn PostgreSQL/dịch vụ khác chiếm cổng                    | Tắt service Postgres cài trực tiếp trên Windows hoặc đổi cổng tương ứng trong `/.env`                                            |
| `node scripts/setup.mjs` báo `[ok]` với Node 20 nhưng CI/stack yêu cầu Node 22 | `setup.mjs` fallback mốc tối thiểu `20` khi không có `.nvmrc`          | Cài/chuyển sang **Node.js 22 LTS** và cài `pnpm` để khớp `STACK.md` và `.github/workflows/ci.yml`                                |
| Hook `pre-commit` không chạy khi commit                                        | Chưa chạy `node scripts/setup.mjs` hoặc repo chưa trỏ `core.hooksPath` | Chạy lại `node scripts/setup.mjs` và kiểm tra `git config core.hooksPath` ra `.githooks`                                         |
| Commit bị chặn bởi `gitleaks` vì chuỗi mẫu giả                                 | Giá trị mẫu trùng rule quét bí mật                                     | Đảm bảo không commit `.env`; nếu là giá trị giả trong tài liệu/mẫu mới hợp lệ, kiểm tra `.gitleaks.toml`                         |
| `postgres_test` mất dữ liệu sau khi restart                                    | Service dùng `tmpfs` để test sạch mỗi lần chạy                         | Hành vi thiết kế đúng; `BE_RendVyn` sẽ chạy `prisma migrate deploy` lên `TEST_DATABASE_URL` trước khi chạy test (`T-03`, `T-31`) |

---

## 6. Tiêu chí hoàn thành (Checklist)

- [ ] Cả 3 thành viên chạy thành công `node scripts/setup.mjs` (đủ Node 22, `pnpm`, Git, Docker, `gitleaks`, `.githooks`).
- [ ] File `/.env` được tạo cục bộ từ `.env.example`, không theo dõi trong Git (`git status` sạch với `.env`) và `gitleaks` không báo lộ bí mật.
- [ ] `docker compose up -d postgres postgres_test mailpit` khởi chạy ổn định; `postgres` (`5434` theo `POSTGRES_PORT` trong `.env.example`) và `postgres_test` (`5433`) đạt `healthy`, Mailpit truy cập được tại `http://localhost:8025`.
- [ ] Các kiểm tra nền tảng xanh (`node scripts/sync-agents.mjs --check`, `node scripts/design/contrast.mjs --if-approved`).
- [ ] Nếu có thay đổi file trong repo cho issue `#1`: chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md) và có ít nhất 1 thành viên khác review, duyệt PR trước khi merge vào `main`.
