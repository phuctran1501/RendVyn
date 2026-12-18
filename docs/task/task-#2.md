# Task #2 — [SETUP] Khởi tạo BE_RendVyn (NestJS, CQRS, Global Filter, Swagger, Healthcheck)

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#2` |
| **Mã task** | `T-02` |
| **Tiêu đề** | `[SETUP] Khởi tạo BE_RendVyn (NestJS, CQRS, Global Filter, Swagger, Healthcheck)` |
| **Ưu tiên** | `P0` |
| **Vùng** | `BE` |
| **Phụ thuộc** | `T-01` (`#1` — Docker local & `/.env`) |
| **Nhánh đề xuất** | `setup/2-init-backend-nestjs` |

---

## 1. Mục tiêu & Phạm vi

Task `T-02` dựng bộ khung chuẩn **NestJS + TypeScript + `pnpm`** trong thư mục `BE_RendVyn/` làm nền cho toàn bộ 19 module Backend:

- Khởi tạo dự án `BE_RendVyn/` chạy trên **Node.js 22 LTS** và **`pnpm`**, tách biệt hoàn toàn với `FE_RendVyn/`.
- Dựng các thành phần lõi dùng chung trong `src/shared/`:
  - `RequestIdMiddleware`: gắn `X-Request-Id` phục vụ truy vết log và lỗi `500`.
  - `DomainError` và `IUnitOfWork` (`src/shared/application/unit-of-work.interface.ts`) phục vụ phân tầng Pragmatic Clean Architecture + CQRS (`@nestjs/cqrs`).
  - `ResponseInterceptor`: chuẩn hóa response thành công `{ success: true, message, data }`.
  - `GlobalExceptionFilter`: chuẩn hóa lỗi `{ success: false, message, errorCode?, errors? }`, ánh xạ mã lỗi Prisma (`P2002 → 409`, `P2025 → 404`, `P2003 → 400`) và che stack trace khi `500`.
- Cấu hình `src/main.ts`: `rawBody: true` (dự phòng webhook Stripe), tiền tố `/api`, `helmet()`, `app.enableCors()`, `ValidationPipe({ whitelist: true, transform: true })`, `@nestjs/throttler`, và **Swagger UI** tại `/api/docs` (chỉ bật ngoài `production`).
- Tạo `HealthModule` (`GET /api/health`) và kiểm chứng bằng Jest + Supertest (`test/health.e2e-spec.ts` + unit test `GlobalExceptionFilter`).
- Cập nhật danh sách tiện ích vào `.agents/rules/backend.md` (rồi chạy `node scripts/sync-agents.mjs`) và ghi phiên bản thực tế vào `STACK.md`.

**Ngoài phạm vi task này:** Chưa viết `prisma/schema.prisma`, `prisma migrate` và `prisma/seed.ts` (`T-03` / `#3`); chưa cài các SDK đặc thù như `stripe`, `cloudinary`, `nodemailer` (chỉ cài khi dựng module tương ứng) và chưa code các module nghiệp vụ (`T-07` trở đi).

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và phạm vi MVP |
| [STACK.md](../../STACK.md) | Danh sách thư viện được phép, Node 22 LTS, `pnpm`, những công nghệ không dùng |
| [ADR-0004](../dev-logs/adr/0004-backend-nestjs-and-prisma.md) | Quyết định dùng NestJS + `class-validator`/`class-transformer` + `@nestjs/swagger` |
| [ADR-0011](../dev-logs/adr/0011-clean-architecture-and-cqrs.md) | Quyết định Pragmatic Clean Architecture + CQRS (`@nestjs/cqrs`) trên 1 PostgreSQL |
| [system-architecture.md](../architecture/system-architecture.md) | Quy tắc phụ thuộc 4 lớp, danh sách 19 module, `IUnitOfWork` & xử lý lỗi |
| [api-conventions.md](../api-spec/api-conventions.md) | Chuẩn envelope JSON `{ success, message, data }`, mã trạng thái HTTP, `UTC` & `VND` |
| [api-spec.md](../api-spec/api-spec.md) | Nguồn chuẩn endpoint REST (khớp toàn bộ contract module sau này) |
| [backend.md](../../.agents/rules/backend.md) | Rule code Backend và mục "Tiện ích có sẵn" cần điền sau khi dựng xong |
| [deployment.md](../architecture/deployment.md) | Cổng `4000`, `CORS_ORIGIN`, lệnh build & start cho Render (`node dist/main.js`) |
| [SETUP.md](../../SETUP.md) | Quy trình `.env.example`, chạy `node scripts/setup.mjs` và lệnh dev `BE_RendVyn/` |
| [database-design.md](../database/database-design.md) | Ngữ cảnh kết nối DB (chuẩn bị cho `T-03`) |
| [business-rules.md](../business/business-rules.md) | Ngữ cảnh `BR-*` để thiết kế `DomainError` và `errorCode` |
| [enum.md](../business/enum.md) | Nguồn enum chuẩn dùng chung cho domain |
| [rbac-matrix.md](../architecture/rbac-matrix.md) | Ngữ cảnh 4 vai trò trước khi dựng Guard ở `T-07` |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành trước khi mở PR |
| [backlog.md](backlog.md) | Thứ tự phụ thuộc với `T-01`, `T-03`, `T-06` |

---

## 3. Danh sách gói cài đặt (khớp `STACK.md`)

Chỉ cài các gói có trong [STACK.md](../../STACK.md). **Không cài** gói `cors` rời vì NestJS dùng `app.enableCors()`.

### 3.1. Gói runtime cho khung nền (`T-02`)

| Gói | Mục đích |
| --- | --- |
| `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express` | Khung NestJS cốt lõi |
| `@nestjs/config` | Đọc và validate biến môi trường từ `BE_RendVyn/.env` |
| `@nestjs/cqrs` | `CommandBus`, `QueryBus`, `EventBus` theo `ADR-0011` |
| `class-validator`, `class-transformer` | Validate DTO toàn cục (`ValidationPipe` `whitelist: true`) |
| `@nestjs/swagger` | Sinh Swagger UI tại `/api/docs` khi dev |
| `helmet`, `@nestjs/throttler` | Header bảo mật HTTP và giới hạn tần suất request |

### 3.2. Gói dev / kiểm thử

| Gói | Mục đích |
| --- | --- |
| `@nestjs/cli`, `@nestjs/schematics`, `@nestjs/testing` | CLI sinh khung và module test NestJS |
| `typescript`, `ts-node`, `@types/node` | Biên dịch và chạy TypeScript |
| `jest`, `@types/jest`, `ts-jest`, `supertest`, `@types/supertest` | Unit test và integration test HTTP |
| `eslint`, `prettier` *(cùng plugin NestJS mặc định)* | Định dạng và kiểm tra chất lượng code |

*(Lưu ý: `prisma`, `@prisma/client` sẽ cài ở `T-03`; `stripe`, `cloudinary`, `multer`, `nodemailer`, `@nestjs/jwt`, `bcrypt`, `socket.io` cài khi làm đúng module liên quan — hoặc chỉ cài `prisma` nếu đã được duyệt ở bước sau.)*

---

## 4. Cấu trúc thư mục chuẩn `BE_RendVyn/` & Quy tắc 4 lớp

```text
BE_RendVyn/
├── .env.example
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── shared/
│   │   ├── application/
│   │   │   └── unit-of-work.interface.ts
│   │   ├── domain/
│   │   │   └── domain.error.ts
│   │   └── presentation/
│   │       ├── filters/
│   │       │   └── global-exception.filter.ts
│   │       ├── interceptors/
│   │       │   └── response.interceptor.ts
│   │       └── middleware/
│   │           └── request-id.middleware.ts
│   └── modules/
│       └── health/
│           ├── presentation/
│           │   └── health.controller.ts
│           └── health.module.ts
└── test/
    └── health.e2e-spec.ts
```

**Quy tắc phụ thuộc 4 lớp cho mọi module (`Presentation → Application → Domain ← Infrastructure`):**

| Lớp | Thư mục / File | Được làm | Không được làm |
| --- | --- | --- | --- |
| **Presentation** | `presentation/*.controller.ts`, `*.gateway.ts` | Khai báo route `/api/<module>`, Swagger decorator, Guard, nhận DTO, gọi `CommandBus`/`QueryBus` | Viết logic nghiệp vụ `BR-*`, gọi thẳng Prisma/Repository, tự mở transaction |
| **Application** | `application/commands/`, `queries/`, `events/`, `dto/` | Điều phối use case (`CommandHandler` dùng `IUnitOfWork`; `QueryHandler` đọc dữ liệu), kiểm tra quyền sở hữu, phát `EventBus` | Phụ thuộc `Request`/`Response` HTTP hoặc gọi thẳng `PrismaService` mở transaction |
| **Domain** | `domain/entities/`, `errors/`, `repositories/*.interface.ts` | Entity, Value Object, rule chuyển trạng thái thuần, `DomainError`, Repository Interface | Import `@prisma/client`, `@nestjs/*`, `axios`, `stripe` hoặc thư viện hạ tầng |
| **Infrastructure** | `infrastructure/persistence/`, `adapters/` | Cài đặt Repository bằng `PrismaService`, `PrismaUnitOfWork`, adapter ngoài | Chứa quy tắc nghiệp vụ hay kiểm tra RBAC |

---

## 5. Các bước thực hiện chi tiết (Git Bash)

### Bước 1: Tạo nhánh làm việc từ `main`

```bash
git checkout main
git pull origin main
git checkout -b setup/2-init-backend-nestjs
```

### Bước 2: Khởi tạo `BE_RendVyn/` bằng NestJS CLI & `pnpm`

```bash
# Tạo project NestJS dùng pnpm làm trình quản lý gói
pnpm dlx @nestjs/cli new BE_RendVyn --package-manager pnpm --strict --skip-git

cd BE_RendVyn

# Cài các gói nền theo STACK.md
pnpm add @nestjs/config @nestjs/cqrs class-validator class-transformer @nestjs/swagger helmet @nestjs/throttler
```

- Kiểm tra file `package.json` vừa sinh ra có đủ script khớp CI (`.github/workflows/ci.yml`): `lint`, `build`, `test`, `test:e2e`, `start:dev`.
- Đảm bảo `package.json` build ra `dist/main.js` (khớp Start Command `node dist/main.js` trong [deployment.md](../architecture/deployment.md)).

### Bước 3: Tạo `BE_RendVyn/.env.example` theo từng bước

Khởi tạo `BE_RendVyn/.env.example` với nhóm biến tối thiểu cần cho `T-02` (các biến DB cổng `5434`/`5433`, JWT, Mail, Stripe, AI sẽ bổ sung theo từng bước ở `T-03` và các module tương ứng):

```env
NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:3000
THROTTLE_TTL_MS=60000
THROTTLE_LIMIT=100
```

Quay về thư mục gốc repo để `setup.mjs` tự tạo `BE_RendVyn/.env` (không ghi đè nếu đã có, và kiểm tra `git status` để chắc chắn `BE_RendVyn/.env` bị `.gitignore` bỏ qua):

```bash
cd ..
node scripts/setup.mjs
```

### Bước 4: Cấu hình `src/main.ts`

Thiết lập `BE_RendVyn/src/main.ts` theo đúng [api-conventions.md](../api-spec/api-conventions.md), [STACK.md](../../STACK.md) và [deployment.md](../architecture/deployment.md):

1. Khởi tạo `NestFactory.create(AppModule, { rawBody: true })` (giữ `rawBody` sẵn cho route webhook Stripe sau này).
2. Gắn `app.use(helmet())` trước các middleware/route khác.
3. Bật CORS qua `app.enableCors({ origin: corsOrigins, credentials: true })` đọc danh sách origin từ `CORS_ORIGIN` (tách theo dấu phẩy `,`).
4. Đặt `app.setGlobalPrefix('api')`.
5. Gắn global `ValidationPipe`:
   - `whitelist: true` (tự loại trường không khai báo trong DTO).
   - `transform: true` (tự chuyển kiểu query/params như `page`, `limit`).
   - `exceptionFactory`: gom lỗi `class-validator` thành mảng `[{ field, message }]` để `GlobalExceptionFilter` trả đúng format chuẩn.
6. Khởi tạo Swagger bằng `@nestjs/swagger` tại `/api/docs` **chỉ khi `NODE_ENV !== 'production'`**, có `addBearerAuth()`.
7. Lắng nghe `process.env.PORT ?? 4000`.

### Bước 5: Tạo các thành phần dùng chung trong `src/shared/`

1. **`src/shared/domain/domain.error.ts`:**
   - Lớp cơ sở `DomainError extends Error` gồm `statusCode`, `errorCode` (`UPPER_SNAKE_CASE`), và `message` (tiếng Việt có dấu). Không import `@nestjs/*` hay `@prisma/*`.
2. **`src/shared/application/unit-of-work.interface.ts`:**
   - Khai báo `UNIT_OF_WORK = Symbol('UNIT_OF_WORK')`, `TransactionContext` (opaque type để giữ `Application` không phụ thuộc `@prisma/client`) và interface `IUnitOfWork { runInTransaction<T>(work: (tx: TransactionContext) => Promise<T>): Promise<T>; }`.
   - *(Lớp `PrismaUnitOfWork` ở `Infrastructure` sẽ được cài đặt ngay khi có `PrismaService` ở `T-03`.)*
3. **`src/shared/presentation/middleware/request-id.middleware.ts`:**
   - Đọc header `x-request-id` từ request hoặc tạo UUID mới (`crypto.randomUUID()`), gắn vào `req.requestId` và set lại header `X-Request-Id` trên response.
4. **`src/shared/presentation/interceptors/response.interceptor.ts`:**
   - Chuẩn hóa response thành công về `{ success: true, message, data }` (hỗ trợ decorator `@ResponseMessage('...')` tùy chọn; mặc định `message: ''`, giữ nguyên nếu handler đã trả đúng envelope `{ success, ... }`).
5. **`src/shared/presentation/filters/global-exception.filter.ts`:**
   - Bắt mọi `DomainError`, `HttpException`, lỗi validate DTO và lỗi Prisma (`error.code` từ Prisma Client: `P2002 → 409`, `P2025 → 404`, `P2003 → 400`).
   - Trả `{ success: false, message, errorCode?, errors? }` theo [api-conventions.md](../api-spec/api-conventions.md).
   - Với lỗi chưa lường trước (`500`): ghi log có cấu trúc kèm `requestId` (tuyệt đối không log bí mật/token) và chỉ trả thông điệp an toàn, **không lộ stack trace**.
6. **Đăng ký toàn cục trong `AppModule`:**
   - Import `ConfigModule.forRoot({ isGlobal: true })`, `CqrsModule.forRoot()`, `ThrottlerModule.forRoot(...)` và gắn `APP_GUARD` (`ThrottlerGuard`), `APP_INTERCEPTOR` (`ResponseInterceptor`), `APP_FILTER` (`GlobalExceptionFilter`).

### Bước 6: Tạo `HealthModule` & bộ test nền (`Jest` + `Supertest`)

1. **`src/modules/health/presentation/health.controller.ts`:**
   - Endpoint `GET /api/health` (public, có Swagger tag `Health`).
   - Trả `{ status: 'ok', service: 'BE_RendVyn', timestamp: new Date().toISOString() }` (sẽ qua `ResponseInterceptor` thành `{ success: true, message: '', data: { ... } }`).
2. **Viết test kiểm chứng:**
   - Unit test cho `GlobalExceptionFilter` (kiểm tra map `DomainError`, lỗi validate có `errors`, mã `P2002`/`P2025`/`P2003` và `500` không lộ stack trace).
   - Integration/E2E test `test/health.e2e-spec.ts` dùng `@nestjs/testing` + `supertest`: gọi `GET /api/health` → kiểm tra HTTP `200`, header `X-Request-Id` và body `{ success: true, data: { status: 'ok', ... } }`; đồng thời kiểm tra route không tồn tại trả `404` đúng format `{ success: false, message }`.

### Bước 7: Cập nhật tài liệu đi kèm

1. Mở [backend.md](../../.agents/rules/backend.md), thay dòng `_Chưa có._` ở mục **Tiện ích có sẵn** bằng đường dẫn và cách dùng ngắn của `ResponseInterceptor`, `GlobalExceptionFilter`, `RequestIdMiddleware`, `DomainError`, `IUnitOfWork`, `HealthController`.
2. Chạy `node scripts/sync-agents.mjs` từ thư mục gốc để đồng bộ sang `.claude/rules/backend.md`.
3. Cập nhật cột **Phiên bản** thật của NestJS/TypeScript đã cài vào [STACK.md](../../STACK.md).

---

## 6. Lệnh kiểm chứng (Git Bash)

Chạy từ `BE_RendVyn/` (và thư mục gốc cho script kiểm tra repo):

```bash
# Trong BE_RendVyn/
cd BE_RendVyn
pnpm run lint
pnpm run build
pnpm test
pnpm run test:e2e

# Chạy dev server để kiểm chứng thủ công (tắt bằng Ctrl+C sau khi kiểm)
pnpm run start:dev
```

Mở một terminal Git Bash khác kiểm tra endpoint đang chạy:

```bash
curl.exe -s http://localhost:4000/api/health
curl.exe -sI http://localhost:4000/api/docs
```

Quay về thư mục gốc repo kiểm tra đồng bộ agent, bảo mật và DoD:

```bash
cd ..
node scripts/sync-agents.mjs --check
gitleaks detect --config .gitleaks.toml --no-git
```

Cuối cùng chạy `/done-check` trước khi tạo PR.

---

## 7. Tiêu chí hoàn thành (Checklist)

- [ ] `BE_RendVyn/` khởi tạo chuẩn NestJS + TypeScript + `pnpm`, không chứa gói ngoài [STACK.md](../../STACK.md) (không cài `cors` rời).
- [ ] `src/shared/` có đủ `DomainError`, `IUnitOfWork` (`src/shared/application/unit-of-work.interface.ts`), `RequestIdMiddleware`, `ResponseInterceptor` và `GlobalExceptionFilter` (map `P2002`, `P2025`, `P2003`, ẩn stack trace `500`).
- [ ] `src/main.ts` bật `rawBody: true`, global prefix `/api`, `helmet`, `enableCors`, `ValidationPipe({ whitelist: true, transform: true })`, Swagger `/api/docs` ngoài `production`, cổng `4000`.
- [ ] `BE_RendVyn/.env.example` đã tạo (chỉ gồm biến cần cho `T-02`) và `BE_RendVyn/.env` không bị Git theo dõi.
- [ ] `GET /api/health` trả `200` đúng chuẩn `{ success: true, message, data }`; `/api/docs` mở được ở dev.
- [ ] `pnpm run lint`, `pnpm run build`, `pnpm test`, `pnpm run test:e2e` chạy xanh toàn bộ.
- [ ] Đã cập nhật mục "Tiện ích có sẵn" trong [backend.md](../../.agents/rules/backend.md), chạy `node scripts/sync-agents.mjs` (`.claude` khớp `.agents`) và cập nhật phiên bản thật vào [STACK.md](../../STACK.md).
- [ ] Chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md) (và CI xanh khi mở PR).
- [ ] Có ít nhất 1 thành viên khác trong nhóm review và duyệt PR trước khi merge vào `main`.
