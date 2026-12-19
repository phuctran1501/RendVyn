# Task #5 — [SETUP] Dựng layout 5 vùng, axiosClient refresh 401, AuthContext & SocketProvider

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#5` |
| **Mã task** | `T-05` |
| **Tiêu đề** | `[SETUP] Dựng layout 5 vùng, axiosClient refresh 401, AuthContext & SocketProvider` |
| **Ưu tiên** | `P0` |
| **Vùng** | `FE` |
| **Story / BR** | `US-06`, `US-21` / `BR-AUTH-03`, `BR-NOTIF-02` |
| **Phụ thuộc** | `T-04` (`#4` — khung `FE_RendVyn/`, token, constants) |
| **Nhánh đề xuất** | `setup/5-layout-auth-socket-client` |

---

## 1. Mục tiêu & Phạm vi

Task `T-05` hoàn thiện phần hạ tầng ứng dụng phía Frontend trong `FE_RendVyn/` để các tính năng `P0`–`P1` (`T-08`+) lắp trang vào chạy ngay:

- Dựng `src/api/axiosClient.ts` đọc `NEXT_PUBLIC_API_URL`, tự gắn `Authorization: Bearer <accessToken>`, giải nén response về `{ success, message, data }`, có hàng đợi chống gọi trùng khi gặp `401` (tự gọi `POST /api/auth/refresh`, trình duyệt tự gửi cookie `httpOnly`, và đồng bộ token mới cho Socket.IO), và xử lý `403` (`ACCOUNT_LOCKED` → đăng xuất & thông báo theo `BR-AUTH-03`).
- Dựng `src/api/authApi.ts` và `src/api/notificationsApi.ts` khớp contract tại [modules/auth.md](../api-spec/modules/auth.md) và [modules/infra.md](../api-spec/modules/infra.md).
- Dựng bộ Context & Provider dùng chung trong `src/context/` và `src/components/providers/`:
  - `ToastContext`: hiển thị thông báo tức thời (tách biệt với chuông `NotificationType` theo `BR-NOTIF-02`).
  - `AuthContext` (`useAuth()`): quản lý phiên đăng nhập, thông tin người dùng hiện tại, vai trò kép `CUSTOMER` + `SELLER`, `login`/`logout`.
  - `SocketProvider`: kết nối `socket.io-client` tới `NEXT_PUBLIC_SOCKET_URL` với `transports: ['polling', 'websocket']` (`ADR-0010`), truyền `auth.token`, cập nhật ngay khi refresh token, ngắt kết nối khi logout/`LOCKED`, lắng nghe `notification:new` (làm mới query thông báo/toast chuông) và `room:reconstruction-progress`.
- Dựng khung **5 vùng App Router** và route guard theo [page-map.md](../ui-ux/page-map.md) và [frontend.md](../../.agents/rules/frontend.md): `(public)`, `(authenticated)`, `(customer)`, `(seller)`, `(admin)` — thiếu quyền chuyển sang `/403` (không tự đăng xuất).
- Dựng bộ component trạng thái dùng chung trong `src/components/common/`: `LoadingSkeleton`, `EmptyState`, `ErrorState`, `ConfirmDialog`, `StatusBadge` (theo bảng màu 9 enum trong [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md)).

**Ngoài phạm vi task này:** Không code giao diện chi tiết trang `/login`, `/register`, `/forgot-password`, `/403` (`T-08`) hay trang `/account/notifications` (`T-30`); chỉ tạo route/layout vỏ tối thiểu để guard hoạt động.

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Vai trò và luồng người dùng trên nền tảng |
| [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md) | Quy tắc thanh dưới mobile 5 mục, route ẩn thanh dưới, màu `StatusBadge`, trạng thái `disabled`/loading |
| [ADR-0010](../dev-logs/adr/0010-realtime-socketio-fallback.md) | Bắt buộc `transports: ['polling', 'websocket']`, ngắt socket khi `LOCKED`, cập nhật `socket.auth.token` |
| [page-map.md](../ui-ux/page-map.md) | Phân chia chính xác 50 trang theo 5 route group `(public)`, `(authenticated)`, `(customer)`, `(seller)`, `(admin)` |
| [api-conventions.md](../api-spec/api-conventions.md) | Format `{ success, message, data }`, lỗi `errorCode` (`ACCOUNT_LOCKED`), `401`/`403` |
| [auth.md](../api-spec/modules/auth.md) | Contract `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout` |
| [ADR-0014](../dev-logs/adr/0014-refresh-token-httponly-cookie.md) | Refresh token trong cookie `httpOnly`, chuyển tiếp `/api/*` qua `rewrites` |
| [users.md](../api-spec/modules/users.md) | Contract `GET /api/users/me` (hồ sơ và danh sách vai trò của bản thân) |
| [infra.md](../api-spec/modules/infra.md) | Contract `GET /api/notifications`, `PATCH /api/notifications/:id/read`, sự kiện Socket.IO `notification:new` & `room:reconstruction-progress` |
| [enum.md](../business/enum.md) | 12 mã `NotificationType` và các enum trạng thái |
| [frontend.md](../../.agents/rules/frontend.md) | Quy tắc `axiosClient`, `useAuth()`, guard 5 vùng, phân biệt 3 kênh thông báo |
| [design.md](../../.agents/rules/design.md) | Tuân thủ token `theme.css` |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí kiểm tra trình duyệt thật và DoD |
| [backlog.md](backlog.md) | Phụ thuộc `T-04` và mở đường cho `T-08`, `T-10`, `T-30` |

---

## 3. Các bước thực hiện chi tiết (Git Bash)

### Bước 1: Tạo nhánh làm việc từ `main`

```bash
git checkout main
git pull origin main
git checkout -b setup/5-layout-auth-socket-client
```

### Bước 2: Dựng `src/api/axiosClient.ts`, `authApi.ts` & `notificationsApi.ts`

1. **`src/api/axiosClient.ts`:**
   - Thêm `rewrites` trong `next.config.ts`: `/api/:path*` sang `${API_PROXY_TARGET}/api/:path*`. Cập nhật `.env.example` và `SETUP.md`: `NEXT_PUBLIC_API_URL=/api`, `API_PROXY_TARGET=http://localhost:4000` (`ADR-0014`).
   - Khởi tạo instance `axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL })`.
   - **Request interceptor:** gắn `Authorization: Bearer <accessToken>` từ bộ quản lý token, chỉ giữ trong bộ nhớ, không ghi vào `localStorage`.
   - **Response interceptor:**
     - Khi thành công: trả thẳng body `{ success, message, data }` từ BE.
     - Khi gặp `401` (trừ chính request `/auth/login`, `/auth/refresh`): xếp hàng các request song song vào `failedQueue` để chỉ gọi **1 lần** `POST /api/auth/refresh` (tránh xoay vòng refresh token bị đụng nhau), lưu access token mới vào bộ nhớ, gọi callback cập nhật token cho Socket.IO rồi replay các request đang chờ; nếu refresh thất bại thì gọi handler đăng xuất.
     - Khi gặp `403` với `errorCode === 'ACCOUNT_LOCKED'` (`BR-AUTH-03`): xóa phiên ngay, hiện Toast thông báo từ `message` của BE và chuyển hướng về `/login`.
     - Khi `403` thông thường (không đủ vai trò/quyền sở hữu): ném nguyên lỗi để guard/trang chuyển `/403`, **không** đăng xuất.
2. **`src/api/authApi.ts` & `src/api/notificationsApi.ts`:**
   - Bọc các hàm gọi API khớp DTO và response trong [modules/auth.md](../api-spec/modules/auth.md), [modules/users.md](../api-spec/modules/users.md) (`GET /api/users/me`) và [modules/infra.md](../api-spec/modules/infra.md).

### Bước 3: Dựng `ToastContext`, `AuthContext` & `SocketProvider`

1. **`src/context/ToastContext.tsx`:**
   - Cung cấp `showSuccess`, `showError`, `showInfo` cho thao tác tức thời của người dùng (`BR-NOTIF-02`), tuân thủ vị trí không che nội dung trên mobile và nút đóng rõ ràng.
2. **`src/context/AuthContext.tsx`:**
   - Quản lý `user`, `isLoading`, `isAuthenticated`, `hasRole(role)`, `login`, `logout`, `refreshUser`.
   - Khi khởi động ở client, khôi phục phiên bằng `POST /api/auth/refresh` (cookie) rồi `GET /api/users/me`, và cung cấp hook `useAuth()`. Chỉ lưu ở client một cờ "từng đăng nhập" không chứa token, để khách vãng lai không bị gọi refresh thừa và sinh lỗi `401` trên console.
3. **`src/context/SocketProvider.tsx`:**
   - Chỉ kết nối khi `isAuthenticated && accessToken` có giá trị; ngắt ngay (`socket.disconnect()`) khi đăng xuất hoặc bị `LOCKED`.
   - Khởi tạo `io(process.env.NEXT_PUBLIC_SOCKET_URL, { transports: ['polling', 'websocket'], auth: { token: accessToken } })` theo `ADR-0010`.
   - Khi `axiosClient` refresh token thành công, cập nhật ngay `socket.auth = { token: newAccessToken }` (và reconnect nếu cần).
   - Lắng nghe `notification:new`: `queryClient.invalidateQueries({ queryKey: ['notifications'] })` (cập nhật chuông realtime, không spam Toast cho mọi sự kiện nền nếu không thuộc quy tắc).
   - Lắng nghe `room:reconstruction-progress`: phát callback/event nội bộ để module `rooms` P2 sử dụng mà không tạo thông báo chuông (`BR-NOTIF-02`).
4. **`src/components/providers/AppProviders.tsx`:**
   - Gộp `QueryClientProvider` + `ToastProvider` + `AuthProvider` + `SocketProvider`, gắn vào `src/app/layout.tsx`.

### Bước 4: Dựng Route Guard & Layout 5 vùng (`App Router`)

1. **`src/components/layout/RouteGuards.tsx`:**
   - `GuestOnlyGuard` (cho `/login`, `/register`, `/forgot-password` — đã đăng nhập điều hướng về `/`).
   - `AuthGuard` (cho `(authenticated)` — chưa đăng nhập chuyển `/login?redirect=...`).
   - `RoleGuard` (`allowedRoles: UserRole[]` — chưa đăng nhập chuyển `/login`, thiếu quyền chuyển `/403` **không đăng xuất**, hỗ trợ user giữ đồng thời `CUSTOMER` và `SELLER`).
2. **5 Route Groups trong `src/app/` (khớp [page-map.md](../ui-ux/page-map.md)):**
   - `src/app/(public)/layout.tsx`: Header công khai (logo chữ/icon RENDVYN, tìm kiếm, giỏ hàng, chuông nếu đã đăng nhập, menu tài khoản), Footer, và thanh điều hướng dưới 5 mục trên mobile (`< 768px`) — tự ẩn theo pathname ở `/login`, `/register`, `/forgot-password`, `/403`, `/sample-rooms` theo [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md).
   - `src/app/(authenticated)/layout.tsx`: bọc `AuthGuard`, dùng layout tài khoản chung cho `/account` và `/account/notifications` (để `ADMIN` thuần cũng vào được mà không dính `403`).
   - `src/app/(customer)/layout.tsx`: bọc `RoleGuard(['CUSTOMER'])`, quản lý thanh điều hướng dưới trên mobile (tự ẩn ở `/rooms/[id]`, `/checkout`, `/checkout/result`).
   - `src/app/(seller)/layout.tsx`: bọc `RoleGuard(['SELLER'])`, sidebar quản trị cửa hàng gọn rõ, ít hiệu ứng chuyển động (`Quản lý` theo `DESIGN_SYSTEM.md`).
   - `src/app/(admin)/layout.tsx`: bọc `RoleGuard(['ADMIN'])`, sidebar quản trị nền tảng kèm vị trí gắn badge đếm chờ duyệt (`T-30`).
3. Bổ sung 1 component `NotificationBell` ở Header (dùng `notificationsApi` + badge số `unreadCount` cập nhật theo `SocketProvider`).

### Bước 5: Dựng bộ `src/components/common/` dùng chung

Tạo các component tái sử dụng tuân thủ 100% token `theme.css` (`DESIGN_SYSTEM.md`):

- `LoadingSkeleton.tsx`: khung xương cho danh sách/thẻ/bảng.
- `EmptyState.tsx`: icon `lucide-react`, tiêu đề, mô tả ngắn và nút CTA tùy chọn.
- `ErrorState.tsx`: hiển thị nguyên văn `message` từ BE và nút **Thử lại**.
- `ConfirmDialog.tsx`: hộp thoại xác nhận hành động quan trọng (hủy đơn, xóa phòng, khóa tài khoản), hỗ trợ trạng thái `isLoading` + `disabled`.
- `StatusBadge.tsx`: ánh xạ đầy đủ 9 nhóm enum trạng thái sang nền 10% màu + chữ `*-strong` theo bảng mục 3 trong [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md).

---

## 4. Lệnh kiểm chứng (Git Bash)

```bash
cd FE_RendVyn
pnpm run lint
pnpm run build

# Chạy dev server (cùng BE_RendVyn nếu test handshake auth/socket)
pnpm run dev
```

Kiểm tra giao diện khung 5 vùng bằng `playwright-cli` (theo `.agents/rules/testing.md`):

- Kiểm tra ở 4 kích thước: `320px`, `375px`, `768px`, `1280px`:
  - Không có thanh cuộn ngang ở `320px`.
  - Thanh điều hướng dưới mobile hiện đúng 5 mục ở trang công khai/mua sắm và tự ẩn ở các route chỉ định (`/login`, `/checkout`, `/rooms/[id]`, `/sample-rooms`).
  - Truy cập vùng `(seller)` hoặc `(admin)` khi chưa đăng nhập/sai vai trò điều hướng đúng `/login` hoặc `/403` (không tự đăng xuất khi `403`).
  - `playwright-cli console` không phát sinh lỗi `error`/hydration mismatch.

Kiểm tra bảo mật mức repo & DoD:

```bash
cd ..
gitleaks detect --config .gitleaks.toml --no-git
```

Cuối cùng chạy `/done-check` trước khi tạo PR.

---

## 5. Tiêu chí hoàn thành (Checklist)

- [ ] `src/api/axiosClient.ts` trả chuẩn `{ success, message, data }`, tự refresh token khi `401` (có hàng đợi chống gọi trùng), xử lý `403 ACCOUNT_LOCKED` và đồng bộ `socket.auth.token`.
- [ ] `AuthContext` (`useAuth()`) quản lý phiên tập trung (component không đọc ghi `localStorage` trực tiếp), hỗ trợ tài khoản vừa là `CUSTOMER` vừa là `SELLER`.
- [ ] `SocketProvider` kết nối `transports: ['polling', 'websocket']` (`ADR-0010`), ngắt socket khi đăng xuất/`LOCKED`, lắng nghe `notification:new` & `room:reconstruction-progress`.
- [ ] 5 vùng `(public)`, `(authenticated)`, `(customer)`, `(seller)`, `(admin)` và route guard hoạt động đúng; thiếu quyền chuyển `/403` không đăng xuất.
- [ ] Thanh điều hướng dưới 5 mục trên mobile hiển thị và tự ẩn đúng danh sách route trong [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md) & [frontend.md](../../.agents/rules/frontend.md).
- [ ] Bộ `components/common/` (`LoadingSkeleton`, `EmptyState`, `ErrorState`, `ConfirmDialog`, `StatusBadge`) dùng 100% token trong `theme.css`, không lỗi tương phản.
- [ ] `pnpm run lint`, `pnpm run build` xanh; `playwright-cli` kiểm tra ở `320/375/768/1280px` không tràn ngang và console không lỗi.
- [ ] Chạy `/done-check` đạt [definition-of-done.md](../standards/definition-of-done.md) và có ít nhất 1 thành viên khác duyệt PR trước khi merge vào `main`.
