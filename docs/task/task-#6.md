# Task #6 — [SETUP] Cấu hình GitHub Actions CI (gitleaks, sync-agents, contrast, lint, build, test)

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#6` |
| **Mã task** | `T-06` |
| **Tiêu đề** | `[SETUP] Cấu hình GitHub Actions CI (gitleaks, sync-agents, contrast, lint, build, test)` |
| **Ưu tiên** | `P0` |
| **Vùng** | `hạ tầng` |
| **Phụ thuộc** | `T-01` (`#1`), `T-02` (`#2`), `T-03` (`#3`), `T-04` (`#4`), `T-05` (`#5`) |
| **Nhánh đề xuất** | `setup/6-configure-github-actions-ci` |

---

## 1. Mục tiêu & Phạm vi

Task `T-06` hoàn thiện luồng **GitHub Actions CI** chạy trên **Node.js 22 LTS** và **`pnpm` 12** cho cả `BE_RendVyn/` và `FE_RendVyn/`, đảm bảo 4 lớp kiểm tra tự động trước khi merge mọi Pull Request:

- **Quét bí mật (`gitleaks`):** chặn lộ khóa API, token, mật khẩu trong lịch sử commit.
- **Kiểm tra bộ khung (`sync-agents` & `contrast`):** đảm bảo `.claude/` đồng bộ với `.agents/` và bảng màu `DESIGN_SYSTEM.md` đạt chuẩn tương phản.
- **Backend (`BE_RendVyn/`):** kiểm tra cài gói (`--frozen-lockfile`), `prisma generate`, `prisma validate`, `lint` nghiêm ngặt (không `--fix` trên CI), `build`, `prisma migrate deploy` trên PostgreSQL tạm, unit test (`pnpm test`) và E2E test (`pnpm run test:e2e`).
- **Frontend (`FE_RendVyn/`):** kiểm tra cài gói (`--frozen-lockfile`), `lint`, và `build` kèm biến môi trường non-secret mặc định để kiểm chứng cấu hình `rewrites()` theo `ADR-0014`.

### Phần đã hoàn tất sớm ở `T-02` (không cần làm lại)

Trong [.github/workflows/ci.yml](../../.github/workflows/ci.yml), một số nâng cấp đã được thực hiện khi merge `T-02` (PR `#44`):

- Đã chuyển sang `actions/checkout@v5`, `actions/setup-node@v5` với `node-version: 22` và `pnpm/action-setup@v4` với `version: 12`.
- Đã sửa thứ tự cờ `pnpm --if-present run lint` và `pnpm --if-present run build` (tránh lỗi ESLint nhận nhầm `--if-present`).
- Đã có sẵn `services.postgres` (`postgres:16`, DB tạm `ci:ci@localhost:5432/ci`), `prisma validate`, `prisma migrate deploy` và `pnpm test`.

### Ngoài phạm vi task này

- Chưa cấu hình deploy thật lên Vercel và Render (`T-42`).
- Chưa đặt các secret/variable deploy (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `PRODUCTION_URL`, `RENDER_DEPLOY_HOOK`, `CRON_SECRET`).
- Chưa viết thêm test nghiệp vụ mới hoặc thêm script test cho `FE_RendVyn/`.

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và phạm vi dự án |
| [STACK.md](../../STACK.md) | Chuẩn Node.js `22 LTS`, `pnpm` 12 và danh sách công nghệ cho phép |
| [SETUP.md](../../SETUP.md) | Hướng dẫn chạy công cụ local, `.env` và xử lý lỗi hook/CI thường gặp |
| [.env.example](../../.env.example) | Mẫu biến môi trường Docker Compose gốc |
| [docker-compose.yml](../../docker-compose.yml) | Cấu hình cụm dịch vụ local (`postgres`, `postgres_test`, `mailpit`) |
| [.gitleaks.toml](../../.gitleaks.toml) | Quy tắc quét bí mật và danh sách `allowlist`/`stopwords` |
| [ci.yml](../../.github/workflows/ci.yml) | Workflow CI chính cần hoàn thiện trong task này |
| [preview.yml](../../.github/workflows/preview.yml) | Workflow deploy Preview FE lên Vercel (cần đồng bộ `node-version: 22`) |
| [deployments.yml](../../.github/workflows/deployments.yml) | Workflow gắn môi trường Production (đã rà soát, không cài Node) |
| [deployment.md](../architecture/deployment.md) | Kiến trúc triển khai, biến môi trường non-secret/secret và quy ước preview |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành PR và quy tắc review nhóm 3 người |
| [testing.md](../../.agents/rules/testing.md) | Lệnh kiểm tra bắt buộc cho FE/BE và yêu cầu kiểm thử |
| [workflow.md](../../.agents/rules/workflow.md) | Quy ước nhánh Git, Conventional Commits và báo cáo |
| [backlog.md](backlog.md) | Thứ tự phụ thuộc với `T-01`–`T-05` và các task tiếp theo |

---

## 3. Hiện trạng CI & 6 điểm cần hoàn thiện trong `T-06`

| # | Hạng mục | Hiện trạng | Cần hoàn thiện |
| :-: | --- | --- | --- |
| 1 | Nhánh kích hoạt & `concurrency` trong `ci.yml` | `on.push.branches` chỉ có `[main]`; chưa có `concurrency` nên push liên tiếp lên PR sẽ chạy chồng nhiều lượt | Thêm `develop` vào `on.push.branches: [main, develop]` và cấu hình `concurrency` (`cancel-in-progress: ${{ github.event_name == 'pull_request' }}`) |
| 2 | `prisma generate` & `test:e2e` cho `BE_RendVyn/` | Chưa gọi `pnpm exec prisma generate` rõ ràng trước `lint`/`build`; bước test chỉ chạy `pnpm test`, bỏ sót `test:e2e` | Chạy `pnpm exec prisma generate` trước `lint`/`build`; chạy thêm `pnpm --if-present run test:e2e` sau `prisma migrate deploy` để kiểm chứng thật với PostgreSQL service của CI |
| 3 | Kiểm tra `lint` nghiêm ngặt ở `BE_RendVyn/` | `BE_RendVyn/package.json` đặt `"lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix"` — cờ `--fix` tự sửa file trên runner thay vì báo lỗi ngay | Tách script `"lint"` (chỉ kiểm tra, không `--fix`) và `"lint:fix"` (dùng khi dev), hoặc bổ sung `"lint:check"` và gọi trong CI |
| 4 | Biến môi trường build cho `FE_RendVyn/` | Bước build FE chưa truyền biến môi trường mặc định nên chưa kiểm chứng nhánh `rewrites()` trong `FE_RendVyn/next.config.ts` | Truyền biến non-secret mặc định ở job `frontend`: `NEXT_PUBLIC_API_URL: /api`, `NEXT_PUBLIC_SOCKET_URL: http://localhost:4000`, `API_PROXY_TARGET: http://localhost:4000` |
| 5 | Cache `pnpm` & tách job `backend` / `frontend` | Job `app` gộp chung vòng lặp `FE_*/ BE_*/` tuần tự, chưa bật cache `pnpm`, khó nhìn nhanh FE hay BE bị đỏ trên PR | Bật `cache: 'pnpm'` kèm `cache-dependency-path` trên `actions/setup-node@v5`; tách `app` thành 2 job chạy song song: `backend` (có `services.postgres`) và `frontend` (không cần Postgres) |
| 6 | Đồng bộ Node 22 trong `preview.yml` | `.github/workflows/preview.yml` dòng 55 vẫn để `node-version: 24`, lệch với `STACK.md` (`22 LTS`) | Đổi `node-version: 24` thành `node-version: 22` trong `preview.yml`. *(Đã kiểm tra `deployments.yml`: không dùng Node nên đạt.)* |

---

## 4. Các bước thực hiện chi tiết (Git Bash)

> **Lưu ý quy trình:** Việc tạo nhánh, sửa file trong `.github/workflows/` và sửa `BE_RendVyn/package.json` đều cần xác nhận trước khi thực hiện. Tài liệu này chỉ hướng dẫn các bước chuẩn.

### Bước 1 — Tạo nhánh làm việc từ `develop`

```bash
git checkout develop && git pull origin develop
git checkout -b setup/6-configure-github-actions-ci
```

### Bước 2 — Cập nhật `.github/workflows/ci.yml`

Đề xuất cấu trúc chuẩn gồm 4 job chạy song song (`secrets`, `kit`, `backend`, `frontend`):

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:

permissions:
  contents: read

concurrency:
  group: ci-${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  # Quét bí mật trong toàn bộ lịch sử commit, có phát hiện thì CI đỏ
  secrets:
    name: Quét bí mật
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
        with:
          fetch-depth: 0
      # gitleaks-action miễn phí cho repo cá nhân. Repo thuộc organization cần secret GITLEAKS_LICENSE.
      - name: Gitleaks
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          GITLEAKS_CONFIG: .gitleaks.toml

  # Kiểm tra cấu hình agent và design system
  kit:
    name: Agent và design system
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: 22
      - name: .claude khớp .agents
        run: node scripts/sync-agents.mjs --check
      - name: Tương phản màu khi DESIGN_SYSTEM.md đã duyệt
        run: node scripts/design/contrast.mjs --if-approved

  # Kiểm tra Backend (BE_RendVyn) với PostgreSQL tạm riêng cho CI
  backend:
    name: Backend (lint, build, prisma, test)
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: BE_RendVyn
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_USER: ci
          POSTGRES_PASSWORD: ci
          POSTGRES_DB: ci
        ports:
          - 5432:5432
        options: >-
          --health-cmd "pg_isready -U ci"
          --health-interval 5s
          --health-timeout 5s
          --health-retries 10
    env:
      DATABASE_URL: postgresql://ci:ci@localhost:5432/ci
      TEST_DATABASE_URL: postgresql://ci:ci@localhost:5432/ci
      DIRECT_URL: postgresql://ci:ci@localhost:5432/ci
    steps:
      - uses: actions/checkout@v5
      - uses: pnpm/action-setup@v4
        with:
          version: 12
      - uses: actions/setup-node@v5
        with:
          node-version: 22
          cache: 'pnpm'
          cache-dependency-path: BE_RendVyn/pnpm-lock.yaml
      - name: Cài gói
        run: pnpm install --frozen-lockfile
      - name: Prisma generate & validate
        run: |
          pnpm exec prisma generate
          pnpm exec prisma validate
      - name: Lint & build
        run: |
          pnpm --if-present run lint
          pnpm --if-present run build
      - name: Migrate DB tạm & chạy test (unit + e2e)
        run: |
          pnpm exec prisma migrate deploy
          pnpm test
          pnpm --if-present run test:e2e

  # Kiểm tra Frontend (FE_RendVyn) — không cần PostgreSQL
  frontend:
    name: Frontend (lint, build)
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: FE_RendVyn
    env:
      NEXT_PUBLIC_API_URL: /api
      NEXT_PUBLIC_SOCKET_URL: http://localhost:4000
      API_PROXY_TARGET: http://localhost:4000
    steps:
      - uses: actions/checkout@v5
      - uses: pnpm/action-setup@v4
        with:
          version: 12
      - uses: actions/setup-node@v5
        with:
          node-version: 22
          cache: 'pnpm'
          cache-dependency-path: FE_RendVyn/pnpm-lock.yaml
      - name: Cài gói
        run: pnpm install --frozen-lockfile
      - name: Lint & build
        run: |
          pnpm --if-present run lint
          pnpm --if-present run build
```

> **Lưu ý:** Nếu nhóm chọn giữ `"lint"` có `--fix` trong `BE_RendVyn/package.json` và tạo script mới `"lint:check"`, đổi dòng `pnpm --if-present run lint` trong job `backend` thành `pnpm run lint:check`.

### Bước 3 — Đồng bộ `preview.yml` và xử lý script `lint` của Backend

1. Trong [.github/workflows/preview.yml](../../.github/workflows/preview.yml), đổi:
   ```yaml
   node-version: 24
   ```
   thành:
   ```yaml
   node-version: 22
   ```
2. Trong `BE_RendVyn/package.json`, thống nhất 1 trong 2 phương án cho script `lint` (hỏi nhóm trước khi sửa):
   - **Phương án A (khuyến nghị):** bỏ `--fix` khỏi `"lint"` và tách `"lint:fix"` cho dev local:
     ```json
     "lint": "eslint \"{src,apps,libs,test}/**/*.ts\"",
     "lint:fix": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix"
     ```
   - **Phương án B:** giữ nguyên `"lint"` cũ và thêm `"lint:check": "eslint \"{src,apps,libs,test}/**/*.ts\""`, rồi gọi `lint:check` trong `ci.yml`.
3. Kiểm tra lại `BE_RendVyn/package.json` không có thay đổi nào ngoài ý muốn và xác nhận `pnpm-lock.yaml` ở cả hai thư mục vẫn khớp `--frozen-lockfile`.

### Bước 4 — Kiểm tra cục bộ toàn bộ lệnh tương ứng 4 job CI

Chạy các lệnh ở Mục 5 trong **Git Bash** để bắt hết lỗi trước khi mở PR.

### Bước 5 — Mở PR nhắm vào `develop` & kiểm tra Branch Protection

1. Commit (sau khi người dùng đồng ý), push nhánh `setup/6-configure-github-actions-ci` và mở Pull Request nhắm vào `develop`.
2. Đảm bảo cả **4 check** trên PR đều xanh:
   - `Quét bí mật`
   - `Agent và design system`
   - `Backend (lint, build, prisma, test)`
   - `Frontend (lint, build)`
3. **Tùy chọn (Admin repo trên GitHub):** Vào **Settings > Branches** (hoặc **Rules > Rulesets**), cấu hình bảo vệ nhánh cho `main` và `develop`:
   - Yêu cầu PR và tối thiểu **1 thành viên khác approve** trước khi merge.
   - Bắt buộc **4 status check** của CI xanh.
   - Cấm force push và xóa nhánh.

---

## 5. Lệnh kiểm chứng local & trên GitHub Actions

Tất cả lệnh chạy trong **Git Bash** trên Windows từ thư mục gốc `d:/RendVyn`:

```bash
# 1. Job secrets (quét thư mục theo dõi hoặc commit range — tránh quét .next/ và graphify-out/)
gitleaks git --log-opts="develop..HEAD" --config .gitleaks.toml --redact --no-banner
# Hoặc kiểm tra nhanh thư mục workflow và tài liệu vừa sửa:
gitleaks dir .github docs/task --config .gitleaks.toml --redact --no-banner

# 2. Job kit
node scripts/sync-agents.mjs --check
node scripts/design/contrast.mjs --if-approved

# 3. Job backend (bật Docker postgres_test cổng 5433 trước khi chạy test:e2e)
cd BE_RendVyn
pnpm exec prisma generate
pnpm exec prisma validate
pnpm run lint
pnpm run build
pnpm test
pnpm run test:e2e
cd ..

# 4. Job frontend
cd FE_RendVyn
NEXT_PUBLIC_API_URL=/api NEXT_PUBLIC_SOCKET_URL=http://localhost:4000 API_PROXY_TARGET=http://localhost:4000 pnpm run lint
NEXT_PUBLIC_API_URL=/api NEXT_PUBLIC_SOCKET_URL=http://localhost:4000 API_PROXY_TARGET=http://localhost:4000 pnpm run build
cd ..
```

Kiểm tra kết quả chạy thật trên GitHub Actions sau khi mở PR:

```bash
gh pr checks --repo phuctran1501/RendVyn
```

---

## 6. Tiêu chí hoàn thành (Checklist)

- [ ] `.github/workflows/ci.yml` chạy trên `push` vào cả `main` và `develop`, trên mọi `pull_request`, và có `concurrency` hủy lượt chạy PR cũ.
- [ ] `ci.yml` dùng Node.js `22`, `pnpm` v12, có `cache: 'pnpm'` và tách rõ 4 job: `secrets`, `kit`, `backend`, `frontend`.
- [ ] Job `backend` chạy đủ `pnpm install --frozen-lockfile`, `prisma generate`, `prisma validate`, `lint` nghiêm ngặt (không `--fix`), `build`, `prisma migrate deploy`, `pnpm test` và `pnpm --if-present run test:e2e` trên PostgreSQL service.
- [ ] Job `frontend` truyền đủ biến môi trường non-secret mặc định (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SOCKET_URL`, `API_PROXY_TARGET`) và chạy `pnpm install --frozen-lockfile`, `lint`, `build`.
- [ ] `.github/workflows/preview.yml` đã đổi `node-version` từ `24` sang `22` cho khớp `STACK.md`.
- [ ] Script `lint` ở `BE_RendVyn/package.json` không còn tự `--fix` khi chạy trên CI.
- [ ] Đã kiểm tra chạy cục bộ toàn bộ lệnh ở Mục 5 không lỗi và `gitleaks` báo `no leaks found`.
- [ ] Toàn bộ 4 check GitHub Actions xanh trên PR thật của `T-06`.
- [ ] Đã chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md).
- [ ] Có ít nhất 1 thành viên khác trong nhóm review và duyệt PR trước khi merge.
