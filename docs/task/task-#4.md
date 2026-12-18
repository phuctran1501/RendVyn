# Task #4 — [SETUP] Khởi tạo FE_RendVyn (Next.js App Router, theme.css, shadcn/ui, Font, Motion)

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#4` |
| **Mã task** | `T-04` |
| **Tiêu đề** | `[SETUP] Khởi tạo FE_RendVyn (Next.js App Router, theme.css, shadcn/ui, Font, Motion)` |
| **Ưu tiên** | `P0` |
| **Vùng** | `FE` |
| **Phụ thuộc** | `T-01` (`#1` — môi trường local) |
| **Nhánh đề xuất** | `setup/4-init-frontend-nextjs` |

---

## 1. Mục tiêu & Phạm vi

Task `T-04` dựng bộ khung chuẩn **Next.js (App Router) + TypeScript + Tailwind CSS + `shadcn/ui`** trong thư mục `FE_RendVyn/` làm nền tảng giao diện cho toàn bộ 50 trang:

- Khởi tạo dự án `FE_RendVyn/` bằng **`pnpm`** trên **Node.js 22 LTS**, cài đúng danh sách gói được phép trong [STACK.md](../../STACK.md) và [ADR-0003](../dev-logs/adr/0003-frontend-nextjs-app-router.md).
- Tạo `FE_RendVyn/src/assets/styles/theme.css` chứa đầy đủ **26 token màu**, bán kính bo góc, bóng nhẹ và kiểu chữ theo [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md) (giữ 85% nền trắng/xám, không dark mode, không gradient trên nút/thẻ).
- Tích hợp font **`Be Vietnam Pro`** (`next/font/google`) và thiết lập preset **`framer-motion`** tại `src/constants/motion.ts` (tôn trọng `prefers-reduced-motion`).
- Cài đặt và tùy biến bộ component nền từ **`shadcn/ui`** vào `src/components/ui/` dùng 100% token trong `theme.css` (không hardcode mã hex, `rgb(`, `slate-`, `gray-`, `shadow-sm/md/lg`).
- Dựng các tiện ích lõi độc lập: `src/constants/` (`routes.ts`, `roles.ts`, `statuses.ts`, `motion.ts` khớp 100% [enum.md](../business/enum.md) và [page-map.md](../ui-ux/page-map.md)), `src/utils/format.ts` (`VND` bằng `Intl.NumberFormat('vi-VN')`, ngày giờ `UTC+7` bằng `dayjs`), và `src/lib/query-client.ts`.
- Cập nhật phiên bản thực tế của Next.js/React/TypeScript vào [STACK.md](../../STACK.md).

**Ngoài phạm vi task này:** Chưa dựng layout 5 vùng (`(public)`, `(authenticated)`, `(customer)`, `(seller)`, `(admin)`), route guard, `axiosClient` refresh `401`, `AuthContext` hay `SocketProvider` — các phần này thuộc **`T-05` (`#5`)**.

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Nguyên tắc sản phẩm và bối cảnh thương hiệu |
| [STACK.md](../../STACK.md) | Danh sách thư viện FE được phép (`Next.js`, `Tailwind`, `shadcn/ui`, `TanStack Query`, `axios`, `zod`...) |
| [ADR-0003](../dev-logs/adr/0003-frontend-nextjs-app-router.md) | Quyết định tách riêng Next.js App Router, không viết logic BE trong API Routes / Server Actions |
| [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md) | Nguồn chuẩn 26 token màu, 31 cặp tương phản `>= 4.5:1`, bo góc, font, icon, chuyển động |
| [page-map.md](../ui-ux/page-map.md) | Danh sách 50 đường dẫn chuẩn để khai báo `src/constants/routes.ts` |
| [api-conventions.md](../api-spec/api-conventions.md) | Quy ước tiền tệ `VND` và thời gian `UTC` → `UTC+7` |
| [enum.md](../business/enum.md) | Hằng số trạng thái và vai trò khớp `src/constants/statuses.ts` & `roles.ts` |
| [frontend.md](../../.agents/rules/frontend.md) | Quy tắc cứng, cấu trúc thư mục `src/` và quy tắc giao diện riêng |
| [design.md](../../.agents/rules/design.md) | Quy tắc chống hardcode màu/shadow ngoài token |
| [SETUP.md](../../SETUP.md) | Lệnh cài gói, chạy cổng `3000` và file `.env.example` |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí kiểm thử responsive và DoD |
| [backlog.md](backlog.md) | Phụ thuộc với `T-01` và nối tiếp sang `T-05` |

---

## 3. Danh sách gói cài đặt (khớp `STACK.md`)

Chỉ cài các thư viện trong [STACK.md](../../STACK.md). Tuyệt đối không thêm thư viện UI/icon/CSS khác (như MUI, Ant Design, Chakra UI, FontAwesome):

| Nhóm | Gói | Mục đích |
| --- | --- | --- |
| **Framework & Ngôn ngữ** | `next`, `react`, `react-dom`, `typescript` | Nền tảng Next.js App Router (`src/`) |
| **Styling, UI & Motion** | `tailwindcss`, `@radix-ui/*` *(qua `shadcn/ui`)*, `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`, `framer-motion` | Token CSS, component `shadcn/ui`, icon nét đơn và chuyển động |
| **HTTP, State & Realtime** | `@tanstack/react-query`, `axios`, `socket.io-client` | Chuẩn bị cho lớp `api/`, `lib/`, `context/` (`T-05`) |
| **Form, Validate & Thời gian** | `react-hook-form`, `@hookform/resolvers`, `zod`, `dayjs` | Validate form và định dạng `UTC+7` (locale `vi`) |
| **Dev & Lint** | `eslint`, `prettier`, `@types/node`, `@types/react`, `@types/react-dom` | Kiểm tra code và TypeScript |

---

## 4. Cấu trúc thư mục chuẩn `FE_RendVyn/`

Khớp bảng cấu trúc trong [frontend.md](../../.agents/rules/frontend.md):

```text
FE_RendVyn/
├── .env.example
├── .gitignore
├── package.json
├── pnpm-lock.yaml
└── src/
    ├── app/
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx               # Trang placeholder tạm để kiểm tra font/token (hoàn thiện ở T-16)
    ├── assets/
    │   └── styles/
    │       └── theme.css          # 26 token màu, bo góc, bóng, chữ khớp DESIGN_SYSTEM.md
    ├── components/
    │   └── ui/                    # Component shadcn/ui đã tùy biến 100% theo token
    ├── constants/
    │   ├── motion.ts              # Preset framer-motion (tôn trọng reduced-motion)
    │   ├── roles.ts               # GUEST, CUSTOMER, SELLER, ADMIN
    │   ├── routes.ts              # Toàn bộ hằng số đường dẫn từ page-map.md
    │   └── statuses.ts            # Enum trạng thái & ánh xạ nhãn tiếng Việt / màu badge
    ├── lib/
    │   ├── query-client.ts        # Cấu hình mặc định TanStack QueryClient
    │   └── utils.ts               # Hàm cn() dùng clsx + tailwind-merge
    └── utils/
        └── format.ts              # formatVnd(), formatDateTimeVN() (UTC -> UTC+7), formatDimensionsCm()
```

---

## 5. Các bước thực hiện chi tiết (Git Bash)

### Bước 1: Tạo nhánh làm việc từ `main`

```bash
git checkout main
git pull origin main
git checkout -b setup/4-init-frontend-nextjs
```

### Bước 2: Khởi tạo Next.js (App Router) bằng `pnpm`

```bash
# Tại thư mục gốc d:\RendVyn
pnpm create next-app FE_RendVyn --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm --skip-install

cd FE_RendVyn
pnpm install
```

- Cài các thư viện được phép trong `STACK.md`:

```bash
pnpm add @tanstack/react-query axios socket.io-client react-hook-form @hookform/resolvers zod lucide-react framer-motion dayjs clsx tailwind-merge class-variance-authority
```

- Đảm bảo `FE_RendVyn/.gitignore` loại trừ `node_modules/`, `.next/`, `.env*` (nhưng giữ `!.env.example`).

### Bước 3: Tạo `FE_RendVyn/.env.example` & sinh `FE_RendVyn/.env.local`

Tạo `FE_RendVyn/.env.example` (chỉ chứa biến `NEXT_PUBLIC_*`, tuyệt đối không đặt bí mật):

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
```

- Copy thủ công thành `FE_RendVyn/.env.local` trên máy cá nhân (khớp [SETUP.md](../../SETUP.md) — lưu ý `scripts/setup.mjs` tạo `.env` từ `.env.example`, với Next.js local cần `.env.local` hoặc `.env`). Kiểm tra `git status` chắc chắn file env thật không bị theo dõi.

### Bước 4: Thiết lập `theme.css` (26 token màu) & Font `Be Vietnam Pro`

1. Tạo `src/assets/styles/theme.css` định nghĩa đủ 26 biến màu CSS (`--color-primary: #23506a`, `--color-primary-dark: #183b4f`, ..., `--color-info-strong: #2b5ba8`), biến bo góc, bóng nhẹ và ánh xạ vào Tailwind CSS theme (`@theme` hoặc biến CSS chuẩn theo Tailwind bản vừa cài) đúng 100% [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md).
2. Import `theme.css` trong `src/app/globals.css` (giữ nền mặc định `page` `#f5f7f9` và chữ `ink` `#1c2730`, **không** bật dark mode `prefers-color-scheme: dark`).
3. Cấu hình font **`Be Vietnam Pro`** qua `next/font/google` (`subsets: ['vietnamese', 'latin']`, weights theo `DESIGN_SYSTEM.md`) trong `src/app/layout.tsx`, `lang="vi"`.

### Bước 5: Cài đặt & tùy biến `shadcn/ui`

1. Khởi tạo `shadcn/ui` (`pnpm dlx shadcn@latest init`) chọn cấu trúc `src/` và CSS variables.
2. Cài nhóm component nền ban đầu: `button`, `input`, `label`, `badge`, `card`, `skeleton`, `dialog`, `sheet` (hoặc cài lần lượt từng component cần dùng).
3. **Rà soát và tùy biến lại 100%** các file vừa sinh trong `src/components/ui/`:
   - Thay toàn bộ màu mặc định (`slate-*`, `gray-*`, `bg-primary`, `shadow-sm`, `shadow-md`, `shadow-lg`...) sang đúng token từ `theme.css` (chỉ dùng `shadow` nhẹ theo `DESIGN_SYSTEM.md`, không dùng gradient trên nút/thẻ, đảm bảo nút/control có `disabled:opacity-50 disabled:cursor-not-allowed`).

### Bước 6: Tạo `constants/`, `utils/`, `lib/` & kiểm tra trang mẫu

1. **`src/constants/routes.ts`:** Khai báo hằng số đường dẫn khớp [page-map.md](../ui-ux/page-map.md) (tránh hardcode chuỗi URL trong component).
2. **`src/constants/roles.ts`:** Khai báo `UserRole` (`GUEST`, `CUSTOMER`, `SELLER`, `ADMIN`).
3. **`src/constants/statuses.ts`:** Khai báo đầy đủ enum và nhãn hiển thị tiếng Việt + mapping nhóm màu badge (`*-strong` trên nền 10% màu) khớp [enum.md](../business/enum.md) và bảng mục 3 trong [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md).
4. **`src/constants/motion.ts`:** Khai báo preset `framer-motion` (`fadeIn`, `slideUp`, `drawerTransition`,...) theo `DESIGN_SYSTEM.md` và hỗ trợ `useReducedMotion()`.
5. **`src/utils/format.ts`:**
   - `formatVnd(amount: number)` dùng `Intl.NumberFormat('vi-VN')` kèm `" đ"`.
   - `formatDateTimeVN(utcIso: string, pattern?: string)` dùng `dayjs` (`locale('vi')`, plugin `utc` + `timezone` sang `Asia/Ho_Chi_Minh` `UTC+7`).
   - `formatDimensionsCm(width: number, depth: number, height: number)` hiển thị kích thước chuẩn `cm`.
6. **`src/lib/query-client.ts`:** Hàm khởi tạo `QueryClient` với `staleTime`, `retry` hợp lý (`retry: false` cho lỗi `401`/`403`/`404`).
7. Cập nhật `src/app/page.tsx` thành trang kiểm tra tối giản (không tràn ngang `320px`, hiển thị font `Be Vietnam Pro`, nút/badge `shadcn/ui` dùng đúng token) và cập nhật phiên bản Next.js/React/TypeScript thật vào [STACK.md](../../STACK.md).

---

## 6. Lệnh kiểm chứng (Git Bash)

```bash
# Kiểm tra độ tương phản token trong DESIGN_SYSTEM.md
node scripts/design/contrast.mjs --if-approved

cd FE_RendVyn
pnpm run lint
pnpm run build

# Chạy dev server hoặc start production build rồi kiểm tra bằng playwright-cli ở 320, 375, 768, 1280px
pnpm run dev
```

Trong terminal khác, kiểm tra không tràn ngang và không lỗi console bằng `playwright-cli` (theo `.agents/rules/testing.md`), sau đó quay về gốc repo kiểm tra bảo mật:

```bash
gitleaks detect --config .gitleaks.toml --no-git
```

Cuối cùng chạy `/done-check` trước khi mở PR.

---

## 7. Tiêu chí hoàn thành (Checklist)

- [ ] `FE_RendVyn/` khởi tạo bằng Next.js App Router + TypeScript + Tailwind + `pnpm`, chỉ chứa các gói trong [STACK.md](../../STACK.md).
- [ ] `src/assets/styles/theme.css` có đủ 26 token màu khớp 100% [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md); `node scripts/design/contrast.mjs --if-approved` đạt 31/31 cặp `>= 4.5:1`.
- [ ] Component trong `src/components/ui/` (`shadcn/ui`) không chứa mã hex trực tiếp, `rgb(`, `slate-`, `gray-`, `shadow-sm`/`md`/`lg` mặc định; font `Be Vietnam Pro` hiển thị đúng dấu tiếng Việt.
- [ ] `src/constants/` khớp 100% `enum.md` & `page-map.md`; `src/utils/format.ts` định dạng đúng `VND` và `UTC+7`.
- [ ] `FE_RendVyn/.env.example` chỉ chứa `NEXT_PUBLIC_*`; `.env.local`/`.env` không bị Git theo dõi và `gitleaks` báo `no leaks found`.
- [ ] `pnpm run lint` và `pnpm run build` xanh; `playwright-cli` kiểm tra trang mẫu không tràn ngang ở `320px`, hiển thị sạch ở `375/768/1280px`, console không lỗi.
- [ ] Đã cập nhật phiên bản Next.js/React/TypeScript vào [STACK.md](../../STACK.md).
- [ ] Chạy `/done-check` đạt [definition-of-done.md](../standards/definition-of-done.md) và có ít nhất 1 thành viên khác duyệt PR trước khi merge vào `main`.
