# BE_RendVyn

Backend API cho nền tảng RENDVYN, xây dựng bằng **NestJS + TypeScript** theo mô hình **Pragmatic Clean Architecture + CQRS**.

## Lệnh thường dùng (Git Bash)

```bash
pnpm install --frozen-lockfile
pnpm run start:dev
pnpm run lint
pnpm run build
pnpm test
pnpm run test:e2e
```

## Địa chỉ local

- API base URL: `http://localhost:4000/api`
- Kiểm tra sống: `GET http://localhost:4000/api/health`
- Swagger UI (dev): `http://localhost:4000/api/docs`

## Tài liệu liên quan

- Hướng dẫn môi trường và biến `.env`: [SETUP.md](../SETUP.md)
- Kiến trúc phân tầng & danh sách module: [system-architecture.md](../docs/architecture/system-architecture.md)
- Nguồn chuẩn REST API: [api-spec.md](../docs/api-spec/api-spec.md)
