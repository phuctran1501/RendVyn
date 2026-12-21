# Task #8 — [UI] Dựng các trang xác thực (/login, /register, /forgot-password), /403 & thiết kế lại trang 404

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#8` |
| **Mã task** | `T-08` |
| **Tiêu đề** | `[UI] Dựng các trang xác thực (/login, /register, /forgot-password), /403 & thiết kế lại trang 404` |
| **Ưu tiên** | `P0` |
| **Vùng** | `FE` |
| **Story / BR** | `US-06` / `BR-AUTH-03` |
| **Phụ thuộc** | `T-04` (`#4`), `T-05` (`#5`), `T-07` (`#7`), `ADR-0014` |
| **Người nhận** | `lexipit3268` |
| **Nhánh đề xuất** | `ui/8-auth-pages` |

---

## 1. Mục tiêu & Phạm vi

Task `T-08` dựng hoàn chỉnh **5 màn hình xác thực và báo lỗi** trong `FE_RendVyn/src/app/`, bám sát 4 page-spec đã `approved`, hệ token [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md) và API contract đã chốt tại [auth.md](../api-spec/modules/auth.md):

1. **`/login`** — [auth-login.md](../ui-ux/pages/auth-login.md) → `FE_RendVyn/src/app/(public)/login/page.tsx` *(hiện đã có file placeholder bọc `GuestOnlyGuard`)*
2. **`/register`** — [auth-register.md](../ui-ux/pages/auth-register.md) → `FE_RendVyn/src/app/(public)/register/page.tsx` *(tạo mới; gồm Bước 1 đăng ký + Bước 2 nhập OTP 6 chữ số & đếm ngược gửi lại 60s)*
3. **`/forgot-password`** — [auth-forgot-password.md](../ui-ux/pages/auth-forgot-password.md) → `FE_RendVyn/src/app/(public)/forgot-password/page.tsx` *(tạo mới; gồm Bước 1 gửi OTP + Bước 2 đặt lại mật khẩu)*
4. **`/403`** — [error-403.md](../ui-ux/pages/error-403.md) → `FE_RendVyn/src/app/(public)/403/page.tsx` *(hiện đã có file placeholder)*
5. **`404` (`not-found.tsx`)** — thiết kế lại đồng bộ phong cách thẻ lỗi với `/403` → `FE_RendVyn/src/app/not-found.tsx` *(thay bản `EmptyState` đơn giản hiện tại từ `#5`)*

### Lưu ý quan trọng khi làm song song với `#9` & `#11` & `#14`

- **BE `#7` đã xong đủ 8 endpoint `/api/auth/*`:** Refresh Token **chỉ** nằm trong httpOnly cookie `rendvyn_refresh_token` ([ADR-0014](../dev-logs/adr/0014-refresh-token-httponly-cookie.md)); tuyệt đối **không** lưu refresh token vào `localStorage`/`sessionStorage`.
- **BE `#9` (`GET /api/users/me`) chưa hoàn thành:** Hiện tại trong `FE_RendVyn/src/context/AuthContext.tsx`, hàm `restoreSession()` gọi `refreshAccessToken()` rồi gọi `authApi.getMe()` (`GET /api/users/me`). Khi F5 tải lại trang lúc chưa có `#9`, endpoint `/api/users/me` sẽ trả `404` khiến `restoreSession()` rơi vào `authSession.setRestoreError(error)`.
  - Lưu ý khi kiểm thử: luồng `login()` trực tiếp dùng `data.user` trả về từ `POST /api/auth/login` nên hoạt động đầy đủ ngay; **không** tự chế mock `/api/users/me` vào nhánh chính và **không** xóa logic `getMe()` trong `AuthContext.tsx`. Hãy ghi chú rõ trong PR nếu F5 trang bảo vệ bị lỗi do chờ `#9`.
- Mọi page-spec (`auth-login.md`, `auth-register.md`, `auth-forgot-password.md`, `error-403.md`) đều đã ở trạng thái `status: approved`.

### Ngoài phạm vi task này

- Chưa dựng trang hồ sơ / đổi mật khẩu khi đã đăng nhập (`/account`, thuộc `T-10`).
- Chưa làm BE `GET /api/users/me` (`T-09`).
- Không sửa code BE trong `BE_RendVyn/` trừ khi phát hiện lệch contract thực tế (nếu lệch thì báo nhóm trước).

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và phạm vi MVP |
| [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md) | Token màu, typography (`Be Vietnam Pro`), bo góc, bóng, chuyển động |
| [page-map.md](../ui-ux/page-map.md) | Bản đồ tuyến trang và quy tắc layout |
| [auth-login.md](../ui-ux/pages/auth-login.md) | Spec trang `/login` |
| [auth-register.md](../ui-ux/pages/auth-register.md) | Spec trang `/register` |
| [auth-forgot-password.md](../ui-ux/pages/auth-forgot-password.md) | Spec trang `/forgot-password` |
| [error-403.md](../ui-ux/pages/error-403.md) | Spec trang `/403` |
| [api-conventions.md](../api-spec/api-conventions.md) | Envelope JSON `{ success, message, data }`, mã HTTP, `errorCode` |
| [auth.md](../api-spec/modules/auth.md) | Nguồn chuẩn 8 endpoint xác thực và cookie `rendvyn_refresh_token` |
| [0014-refresh-token-httponly-cookie.md](../dev-logs/adr/0014-refresh-token-httponly-cookie.md) | Cơ chế cookie httpOnly & Next.js `rewrites` |
| [enum.md](../business/enum.md) | `UserStatus`, `Role`, `OtpPurpose` |
| [frontend.md](../../.agents/rules/frontend.md) | Quy ước Next.js App Router, TanStack Query, `axiosClient` |
| [design.md](../../.agents/rules/design.md) | Quy tắc tuân thủ Design System (cấm màu/shadow mặc định Tailwind) |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành PR |
| [backlog.md](backlog.md) | Thứ tự phụ thuộc với `T-07`, `T-09`, `T-10` |

---

## 3. Tầng API, Component & Ánh xạ 5 màn hình

### 3.1. Tái sử dụng từ `T-04`, `T-05` & `T-16`

Dùng lại tối đa những gì đã có trong `FE_RendVyn/src/`:
- **API sẵn có:** `FE_RendVyn/src/api/authApi.ts` đã khai báo đủ `register`, `verifyEmail`, `resendOtp`, `login`, `logout`, `forgotPassword`, `resetPassword`, `getMe`. Kiểm tra khớp type với `BE_RendVyn` trước khi dùng.
- **Auth & Guard:** `context/AuthContext.tsx` (`useAuth`), `context/ToastContext.tsx`, `components/layout/RouteGuards.tsx` (`GuestOnlyGuard`), `lib/api-error.ts`, `constants/routes.ts`.
- **UI & Common:** `components/ui/` (`button`, `card`, `input`, `label`, `skeleton`), `components/common/` (`LoadingSkeleton`, `ErrorState`), `hooks/useMotionPreset.ts`, `constants/motion.ts`.

### 3.2. File mới / cập nhật dự kiến

```text
FE_RendVyn/src/
├── components/
│   ├── auth/
│   │   ├── AuthCardShell.tsx          # Khung thẻ căn giữa trên nền page, tiêu đề + phụ đề + chân liên kết
│   │   ├── PasswordInput.tsx          # Ô nhập mật khẩu kèm nút ẩn/hiện (Eye / EyeOff)
│   │   ├── OtpVerificationForm.tsx    # Ô nhập OTP 6 chữ số + bộ đếm ngược cooldown 60s + gửi lại OTP
│   │   ├── LoginForm.tsx              # Form đăng nhập (?redirect=..., link nhanh khi EMAIL_NOT_VERIFIED)
│   │   ├── RegisterForm.tsx           # Bước 1 đăng ký → Bước 2 OTP (hỗ trợ ?step=verify&email=...)
│   │   └── ForgotPasswordForm.tsx     # Bước 1 gửi OTP → Bước 2 đặt lại mật khẩu
│   └── common/
│       ├── ErrorPageCard.tsx          # Thẻ lỗi dùng chung cho /403 và 404 (icon, mã lỗi, tiêu đề, mô tả, nút)
│       └── BackButton.tsx             # Client component nút Quay lại (router.back() với fallback /)
└── app/
    ├── not-found.tsx                  # Thiết kế lại trang 404 đồng bộ thẻ lỗi với /403
    └── (public)/
        ├── login/page.tsx             # Thay PagePlaceholder bằng LoginForm (giữ GuestOnlyGuard + Suspense)
        ├── register/page.tsx          # Tạo mới (bọc GuestOnlyGuard + Suspense)
        ├── forgot-password/page.tsx   # Tạo mới (bọc GuestOnlyGuard)
        └── 403/page.tsx               # Thay PagePlaceholder bằng ErrorPageCard 403 (không đăng xuất)
```

*(Lưu ý: kiểm tra `FE_RendVyn/src/constants/routes.ts` và `FE_RendVyn/src/components/layout/` xem có cần ẩn thanh điều hướng dưới mobile trên 4 route xác thực/`/403` hay chưa.)*

### 3.3. Ánh xạ 5 màn hình → API → Xử lý mã lỗi → Responsive

| Route | API gọi | Mã lỗi BE cần ánh xạ (`auth.constants.ts`) | Responsive (`320 / 375 / 768 / 1280px`) |
| --- | --- | --- | --- |
| `/login` | `useAuth().login()` → `POST /api/auth/login` | `INVALID_CREDENTIALS` (`401`), `EMAIL_NOT_VERIFIED` (`403` → hiện link nhanh sang `/register?step=verify&email=...`), `ACCOUNT_LOCKED` (`403`), `429` (rate limit) | `320/375px`: 1 cột, padding `16px`, nút/input cao `>= 44px`, ẩn BottomNav; `768/1280px`: thẻ `max-w-[420px]` |
| `/register` | `authApi.register`, `authApi.verifyEmail`, `authApi.resendOtp` | `EMAIL_ALREADY_EXISTS` (`409`), `EMAIL_ALREADY_VERIFIED` (`409`), `OTP_INVALID` (`400`), `OTP_EXPIRED` (`400`), `OTP_MAX_ATTEMPTS` (`429`), `OTP_COOLDOWN_ACTIVE` (`429`), `ACCOUNT_LOCKED` (`403`), `MAIL_DELIVERY_FAILED` (`503`) | `320/375px`: 1 cột, padding `16px`, nút/input cao `>= 44px`, ẩn BottomNav; `768/1280px`: thẻ `max-w-[460px]` |
| `/forgot-password` | `authApi.forgotPassword`, `authApi.resetPassword`, `authApi.resendOtp` | `OTP_INVALID` (`400`), `OTP_EXPIRED` (`400`), `OTP_MAX_ATTEMPTS` (`429`), `OTP_COOLDOWN_ACTIVE` (`429`), `ACCOUNT_LOCKED` (`403`), `MAIL_DELIVERY_FAILED` (`503`) | `320/375px`: 1 cột, nút/input cao `>= 44px`, ẩn BottomNav; `768/1280px`: thẻ `max-w-[440px]` |
| `/403` | Không gọi API | Không áp dụng (giữ nguyên phiên hiện tại, không gọi `logout`) | `320/375px`: 1 cột, ẩn BottomNav, nút rộng `100%` cao `44px`; `768/1280px`: thẻ `max-w-[480px]` |
| `404` (`not-found.tsx`) | Không gọi API | Không áp dụng (giữ nguyên phiên hiện tại; icon `SearchX`, mã `404`, tiêu đề *"Không tìm thấy trang"*, mô tả *"Đường dẫn không đúng hoặc trang đã bị gỡ."*, nút `Về trang chủ` (`Home` → `/`) và `Quay lại trang trước` (`ArrowLeft` → `router.back()` fallback `/`)) | `320/375px`: 1 cột, nút rộng `100%` cao `>= 44px`; `768/1280px`: thẻ `max-w-[480px]` căn giữa trên nền `page` |

> **Khớp validation với Backend (`BE_RendVyn/src/modules/auth/domain/auth.constants.ts`):**
> - `email`: bắt buộc, đúng định dạng email.
> - `password` / `newPassword`: `8–72` ký tự, bắt buộc gồm **chữ hoa, chữ thường và số** (`/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/`).
> - `fullName`: `2–100` ký tự.
> - `phone` (tùy chọn): 10 chữ số bắt đầu bằng `0` (`/^0\d{9}$/`).
> - `otpCode`: đúng `6` chữ số (`/^\d{6}$/`).

### 3.4. Quy tắc Design System & Next.js 16 bắt buộc

- Chỉ dùng token từ `FE_RendVyn/src/assets/styles/theme.css` (`bg-page`, `bg-surface`, `text-ink`, `text-muted`, `text-primary`, `text-danger`, `shadow-card`, `shadow-raised`, ...).
- **Cấm:** mã màu hex trực tiếp, `rgb(`, `slate-*`, `gray-*`, `shadow-sm`, `shadow-md`, `shadow-lg`.
- Icon chỉ lấy từ `lucide-react` (`LogIn`, `Eye`, `EyeOff`, `UserPlus`, `CheckCircle2`, `RotateCcw`, `Mail`, `KeyRound`, `Home`, `ArrowLeft`, `ShieldAlert`, `SearchX`).
- Hiệu ứng chỉ dùng preset `fade` từ `constants/motion.ts` (tôn trọng `prefers-reduced-motion`).
- Bọc mọi component dùng `useSearchParams()` trong **`<Suspense>`** để `next build` trên Next.js 16 không báo lỗi.
- Kiểm tra an toàn query `?redirect=...` trước khi `router.replace()`: chỉ cho phép đường dẫn nội bộ bắt đầu bằng `/` và không bắt đầu bằng `//` (chống Open Redirect).
- Mọi nút submit/gửi lại OTP phải có trạng thái `disabled` + loading chống bấm đúp.

---

## 4. Các bước thực hiện & Lệnh kiểm chứng (Git Bash)

> **Lưu ý quy trình:** Tạo nhánh, cài package (kiểm tra `package.json` trước khi cài — không tự cài nếu chưa xin phép) đều cần xác nhận. Không tự commit/push.

### Bước 1 — Tạo nhánh từ `develop`

```bash
git checkout develop && git pull origin develop
git checkout -b ui/8-auth-pages
```

### Bước 2 — Triển khai theo thứ tự

1. Kiểm tra lại `FE_RendVyn/package.json` (xem `zod` / `react-hook-form` đã có chưa; nếu chưa thì xin phép hoặc dùng validation helper gọn bằng TypeScript thuần / gói sẵn có).
2. Dựng nhóm component `FE_RendVyn/src/components/auth/` (`AuthCardShell`, `PasswordInput`, `OtpVerificationForm`).
3. Dựng `/login`, `/register`, `/forgot-password`, `/403` đúng 4 page-spec và thiết kế lại `FE_RendVyn/src/app/not-found.tsx` (trang `404`) dùng chung thẻ lỗi `ErrorPageCard` + `BackButton` với `/403`, rồi nối `authApi` / `useAuth()`.
4. Đảm bảo `redirect` sau đăng nhập: về `?redirect=...` (nếu là path nội bộ hợp lệ), hoặc `/admin` nếu user có role `ADMIN`, còn lại về `/`.

### Bước 3 — Kiểm tra tĩnh & build

```bash
cd FE_RendVyn
pnpm run lint
pnpm run build
cd ..
```

### Bước 4 — Kiểm tra trình duyệt thật bằng `playwright-cli`

Chạy BE local (hoặc trỏ proxy đúng) + Mailpit (`docker compose up -d mailpit`) + FE (`cd FE_RendVyn && pnpm dev`), sau đó kiểm tra cả 5 màn hình ở 4 kích thước **`320px`**, **`375px`**, **`768px`**, **`1280px`**:
- Không có lỗi console hay hydration mismatch.
- Không tràn ngang ở `320px`.
- Kiểm tra luồng thật: `/register` → đọc OTP từ Mailpit (`http://localhost:8025`) → xác minh → `/login` (kiểm tra có cookie httpOnly `rendvyn_refresh_token`, không có token trong `localStorage`) → `/forgot-password` → đặt lại mật khẩu → `/403` (giữ nguyên phiên khi `CUSTOMER` mở `/admin`) → mở đường dẫn không tồn tại như `/khong-ton-tai` để kiểm tra trang `404` (nút `Về trang chủ` và `Quay lại trang trước` hoạt động, giữ nguyên phiên).

---

## 5. Tiêu chí hoàn thành (Checklist)

- [ ] Đủ 4 trang `/login`, `/register`, `/forgot-password`, `/403` khớp 4 page-spec đã `approved`, và trang `404` (`FE_RendVyn/src/app/not-found.tsx`) đã thiết kế lại đồng bộ thẻ lỗi với `/403` (icon `SearchX`, mã `404`, nút `Về trang chủ` & `Quay lại trang trước` fallback `/`, giữ nguyên phiên).
- [ ] Khớp API contract [auth.md](../api-spec/modules/auth.md) và mã lỗi thực tế trong `BE_RendVyn/src/modules/auth/domain/auth.constants.ts` (đặc biệt `OTP_COOLDOWN_ACTIVE`, `OTP_MAX_ATTEMPTS`).
- [ ] Chống Open Redirect cho `?redirect=...`; Refresh Token không xuất hiện trong JS/`localStorage`.
- [ ] Đủ trạng thái loading, disabled chống bấm đúp, lỗi inline rõ ràng, cooldown OTP `60s`.
- [ ] Có `<Suspense>` bọc `useSearchParams()`.
- [ ] Tuân thủ tuyệt đối `DESIGN_SYSTEM.md` (không hex/`slate-*`/`gray-*`/`shadow-sm|md|lg`).
- [ ] Đã kiểm tra `playwright-cli` ở `320/375/768/1280px` không lỗi console, không tràn ngang.
- [ ] `pnpm run lint` và `pnpm run build` xanh; CI xanh trên PR.
- [ ] Đã chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md).
- [ ] Có ít nhất 1 thành viên khác review và duyệt PR trước khi merge.
