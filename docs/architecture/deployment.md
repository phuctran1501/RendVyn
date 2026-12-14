---
status: draft
updated: 2026-12-08
---

# Triển khai

Nơi chạy từng phần của hệ thống, biến môi trường theo môi trường, và cách deploy. Nền tảng lấy theo `STACK.md`. Preset React + Express + Prisma dùng Vercel cho FE, Render cho BE, PostgreSQL trên Supabase.

<!--
Hướng dẫn điền:
- Chỉ ghi URL khi đã có thật. Chưa deploy thì để trống, không đoán tên miền.
- Không ghi giá trị bí mật vào đây. Chỉ ghi tên biến và nơi đặt nó.
- Sửa Docker, CI/CD, cấu hình deploy phải xin phép người dùng trước.
-->

## 1. Môi trường

| Môi trường | FE | BE | CSDL | URL | Deploy khi |
| --- | --- | --- | --- | --- | --- |
| Local | `npm run dev` | `npm run dev` | | `http://localhost:...` | Chạy tay |
| Preview | Mỗi PR, qua `preview.yml` | Không có, dùng BE ghi ở mục 5 | | Comment trên PR | Mở hoặc đẩy commit lên PR |
| Production | | | | | |

<!-- Thêm dòng Staging nếu dự án có. -->

## 2. Biến môi trường

| Biến | Dùng ở | Local | Production đặt ở |
| --- | --- | --- | --- |
| | | | |

<!-- Danh sách biến lấy từ .env.example. Cột cuối ghi nơi đặt, ví dụ Vercel Project Settings, Render Environment, GitHub Secrets. -->

## 3. Cách deploy

<!--
Ghi từng bước theo nền tảng đã chọn. Với preset:
- FE: nối repo vào Vercel, Root Directory là FE_<Tên>, đặt biến VITE_*.
- BE: tạo Web Service trên Render, Root Directory là BE_<Tên>, lệnh build có prisma generate, đặt biến môi trường.
- Migration production chạy tay theo docs/database/database-design.md, không tự chạy trong lệnh build.
-->

_Chưa có._

## 4. Hiện link trên GitHub

`.github/workflows/deployments.yml` gắn môi trường `Production` vào mục **Deployments** của repo sau mỗi lần push lên `main`.

- Đặt biến repo `PRODUCTION_URL` ở **Settings > Secrets and variables > Actions > Variables**. Chưa đặt thì workflow bỏ qua.
- Chỉ cần secret `RENDER_DEPLOY_HOOK` khi đã tắt tự động deploy trên Render và muốn GitHub kích hoạt deploy.

## 5. Preview cho PR

`.github/workflows/preview.yml` deploy FE lên Vercel cho mỗi PR, gắn môi trường `Preview` vào mục **Deployments** và comment link vào PR. Mỗi lần đẩy commit, comment cũ được sửa lại thay vì thêm comment mới. BE không có bản preview.

**Bật lên:**

1. Nối repo vào Vercel như mục 3, Root Directory là `FE_<Tên>`.
2. Tắt tự tạo preview của Vercel để không deploy hai lần: **Project Settings > Git > Ignored Build Step**, chọn Custom, nhập `if [ "$VERCEL_ENV" = "preview" ]; then exit 0; else exit 1; fi`. Production trên `main` vẫn tự deploy như cũ.
3. Đặt 3 secret ở **Settings > Secrets and variables > Actions > Secrets**:

| Secret | Lấy ở đâu |
| --- | --- |
| `VERCEL_TOKEN` | Vercel > Account Settings > Tokens |
| `VERCEL_ORG_ID` | File `.vercel/project.json` sau khi chạy `vercel link` trong thư mục FE, trường `orgId` |
| `VERCEL_PROJECT_ID` | Cùng file đó, trường `projectId` |

Chưa đặt đủ 3 secret thì workflow bỏ qua, không báo lỗi. PR từ repo fork không nhận được secret nên cũng không có preview.

**API mà bản preview gọi:** lấy từ biến môi trường mục **Preview** trên Vercel, ví dụ `VITE_API_URL`.

- Trỏ vào BE production thì mọi thao tác trên bản preview ghi vào dữ liệu thật. Chỉ chấp nhận khi đã hiểu rủi ro, tốt hơn là có BE staging riêng.
- BE phải cho phép CORS từ tên miền preview của Vercel, dạng `https://<du-an>-<chuoi>-<team>.vercel.app`.
- Dự án có nhiều thư mục `FE_*` thì mỗi thư mục là một project Vercel riêng: chép job `frontend` thành job mới với `VERCEL_PROJECT_ID` khác.

## 6. Sau khi deploy

- Mở URL production, đi qua luồng chính bằng `playwright-cli`.
- Kiểm tra log BE không có lỗi khi khởi động.

## Chưa chốt

_Chưa có._
