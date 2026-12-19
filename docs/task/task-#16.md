# Task #16 — [UI] Dựng trang chủ, tìm kiếm, so sánh & chi tiết SP công khai (/, /products, /products/compare, /products/[slug])

| Thuộc tính | Giá trị |
| --- | --- |
| **Issue** | `#16` |
| **Mã task** | `T-16` |
| **Tiêu đề** | `[UI] Dựng trang chủ, tìm kiếm, so sánh & chi tiết SP công khai (/, /products, /products/compare, /products/[slug])` |
| **Ưu tiên** | `P0` |
| **Vùng** | `FE` |
| **Story / BR** | `US-09` (kèm `US-11`, `US-17` ở trang chi tiết) / `BR-CATALOG-03`, `BR-CATALOG-07` |
| **Phụ thuộc** | `T-04` (`#4`), `T-05` (`#5`) |
| **Người nhận** | `NamIvsb02` |
| **Nhánh đề xuất** | `ui/16-public-catalog-pages` |

---

## 1. Mục tiêu & Phạm vi

Task `T-16` dựng hoàn chỉnh **4 trang mua sắm công khai** trong `FE_RendVyn/src/app/(public)/` bám sát 4 page-spec đã `approved`, hệ token [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md) và API contract đã chốt:

1. **`/`** — [home.md](../ui-ux/pages/home.md) → `FE_RendVyn/src/app/(public)/page.tsx`
2. **`/products`** — [products-list.md](../ui-ux/pages/products-list.md) → `FE_RendVyn/src/app/(public)/products/page.tsx`
3. **`/products/compare`** — [products-compare.md](../ui-ux/pages/products-compare.md) → `FE_RendVyn/src/app/(public)/products/compare/page.tsx`
4. **`/products/[slug]`** — [product-detail.md](../ui-ux/pages/product-detail.md) → `FE_RendVyn/src/app/(public)/products/[slug]/page.tsx`

### Lưu ý quan trọng khi làm song song với Backend

- Khi các module BE `catalog` (`T-14`, `T-15`), `reviews` (`T-27`), `cart` (`T-18`) và `users` (`T-09`) chưa merge xong, FE vẫn gọi đúng endpoint thật qua `axiosClient` theo contract trong `docs/api-spec/modules/`.
- Khi API chưa sẵn sàng hoặc lỗi mạng, UI phải hiển thị gọn **`ErrorState`** / **`EmptyState`** kèm nút `Thử lại`. **Không** hardcode dữ liệu giả vào code production (nếu cần test visual khi BE chưa chạy thì chỉ mock cục bộ ngoài nhánh chính hoặc gỡ sạch trước khi mở PR).

### Ngoài phạm vi task này

- Chưa dựng trình xem 3D Three.js thật (`T-34` sau khi cài gói theo `ADR-0012`); hiện dùng khung ảnh tĩnh + placeholder nền `surface` kèm nút chuyển đổi/bỏ qua đúng theo spec.
- Tìm kiếm bằng hình ảnh (`POST /api/products/image-search`, `P2`) chỉ đặt nút/nhãn đánh dấu giai đoạn sau theo [products-list.md](../ui-ux/pages/products-list.md), không gọi AI thật.
- Chưa dựng trang `/shops/[slug]` (`T-13`), `/cart` (`T-19`) hay `/sample-rooms` chi tiết (`T-36`).

---

## 2. Tài liệu tham chiếu

| Tài liệu | Vai trò trong task |
| --- | --- |
| [PRODUCT.md](../../PRODUCT.md) | Bối cảnh sản phẩm và trải nghiệm Spatial Commerce |
| [DESIGN_SYSTEM.md](../../DESIGN_SYSTEM.md) | Token màu, typography (`Be Vietnam Pro`), bo góc, bóng, chuyển động |
| [page-map.md](../ui-ux/page-map.md) | Bản đồ tuyến trang và quy tắc layout |
| [home.md](../ui-ux/pages/home.md) | Spec trang `/` |
| [products-list.md](../ui-ux/pages/products-list.md) | Spec trang `/products` |
| [products-compare.md](../ui-ux/pages/products-compare.md) | Spec trang `/products/compare` |
| [product-detail.md](../ui-ux/pages/product-detail.md) | Spec trang `/products/[slug]` |
| [api-conventions.md](../api-spec/api-conventions.md) | Chuẩn envelope JSON, phân trang `data.items` + `data.pagination`, `errorCode` |
| [catalog.md](../api-spec/modules/catalog.md) | Contract `categories`, `brands`, `products`, `compare`, chi tiết `:slug` |
| [reviews.md](../api-spec/modules/reviews.md) | Contract danh sách đánh giá, phản hồi shop và báo cáo vi phạm |
| [users.md](../api-spec/modules/users.md) | Contract wishlist (`POST /api/users/me/wishlist`, `DELETE .../:productId`) |
| [enum.md](../business/enum.md) | Enum `ProductStatus`, `ReviewStatus`, `Role` |
| [frontend.md](../../.agents/rules/frontend.md) | Quy ước Next.js App Router, TanStack Query, gọi API qua `axiosClient` |
| [design.md](../../.agents/rules/design.md) | Quy tắc tuân thủ Design System (cấm màu/shadow mặc định Tailwind) |
| [definition-of-done.md](../standards/definition-of-done.md) | Tiêu chí hoàn thành PR |
| [backlog.md](backlog.md) | Thứ tự phụ thuộc với `T-14`, `T-15`, `T-18`, `T-19` |

---

## 3. Tầng API, Component dùng chung & Ánh xạ 4 trang

### 3.1. Tái sử dụng từ `T-04` & `T-05`

Dùng lại tối đa các tiện ích đã có sẵn trong `FE_RendVyn/src/`:
- API & state: `api/axiosClient.ts`, `api/types.ts`, `constants/query-keys.ts`, `constants/routes.ts`, `context/AuthContext.tsx`, `context/ToastContext.tsx`, `lib/api-error.ts`.
- Common & UI: `components/common/` (`EmptyState`, `ErrorState`, `LoadingSkeleton`, `StatusBadge`, `ConfirmDialog`), `components/ui/` (`button`, `badge`, `card`, `dialog`, `input`, `label`, `sheet`, `skeleton`).
- Tiện ích: `utils/format.ts` (định dạng giá `VND`), `hooks/useMotionPreset.ts`, `constants/motion.ts`.

### 3.2. File API & Component mới dự kiến

```text
FE_RendVyn/src/
├── api/
│   ├── catalogApi.ts          # getCategories, getBrands, getProducts, compareProducts, getProductBySlug, getSampleRooms
│   ├── reviewsApi.ts          # getProductReviews, replyReview, reportReview
│   └── wishlistApi.ts         # addToWishlist, removeFromWishlist (khớp users.md)
├── components/
│   └── catalog/
│       ├── ProductCard.tsx            # Ảnh, line-clamp-2, giá VND, kích thước cm, shop, nút tim/so sánh
│       ├── ProductDimensionTag.tsx    # Hiển thị D × R × C cm (nét accent / accent-strong)
│       ├── ProductFilterPanel.tsx     # Sidebar desktop + Sheet slide-panel mobile
│       ├── CompareFloatingBar.tsx     # Thanh nổi giữ 2–4 sản phẩm so sánh (?ids=...)
│       ├── VariantSelector.tsx        # Chọn màu/chất liệu, cập nhật giá & availableStock
│       ├── ProductReviewsSection.tsx  # Đánh giá VISIBLE + dialog báo cáo + form phản hồi SELLER
│       └── ProductActionBar.tsx       # Thanh cố định mobile ngay trên BottomNav (/products/[slug])
└── app/(public)/
    ├── page.tsx                       # /
    └── products/
        ├── page.tsx                   # /products
        ├── compare/page.tsx           # /products/compare
        └── [slug]/page.tsx            # /products/[slug]
```

*(Ghi chú: bổ sung thêm mục Component dùng chung vào `DESIGN_SYSTEM.md` nếu nhóm thống nhất tái sử dụng `ProductCard`, `ProductDimensionTag` ở nhiều nơi khác.)*

### 3.3. Ánh xạ 4 trang → API → Trạng thái → Responsive

| Route | API chính | Trạng thái bắt buộc | Responsive chính (`320 / 375 / 768 / 1280px`) |
| --- | --- | --- | --- |
| `/` | `GET /api/categories`, `GET /api/sample-rooms`, `GET /api/products?sort=popular&limit=8` | Skeleton hero + 8 danh mục + 8 thẻ SP; rỗng có nút `Tải lại`; lỗi có `Thử lại` | `320px`: 1–2 cột + BottomNav; `375px`: 2 cột; `768px`: 3 cột; `1280px`: 4 cột (`max-w-[1280px]`) |
| `/products` | `GET /api/categories`, `GET /api/brands`, `GET /api/products`, `POST /api/users/me/wishlist` | Skeleton lưới SP; rỗng có `Xóa tất cả bộ lọc`; lỗi `Thử lại`; `401` khi yêu thích dẫn `/login?redirect=/products` | `320/375px`: filter dạng `slide-panel`, lưới 1–2 cột; `768px`: 3 cột; `1280px`: sidebar trái + 4 cột |
| `/products/compare` | `GET /api/products/compare?ids=...`, `GET /api/products`, `POST /api/cart/items` | Skeleton 3–4 cột; rỗng khi `< 2` ID dẫn `/products`; lỗi `400` khi sai/quá 4 ID; `403` nếu `SELLER` tự mua hàng shop mình | `320/375px`: cuộn ngang **trong khung bảng**, cả trang không tràn ngang; `768/1280px`: 2–4 cột |
| `/products/[slug]` | `GET /api/products/:slug`, `GET /api/products/:productId/reviews`, `POST /api/reviews/:id/reply`, `POST /api/reviews/:id/report`, `POST /api/cart/items`, `POST /api/users/me/wishlist` | Skeleton 2 cột + 3 đánh giá; `404` có nút về `/products`; rỗng riêng ở mục đánh giá; `409` báo tồn kho khả dụng; `403` tự mua shop mình | `320/375px`: 1 cột, 2 nút `Thêm vào giỏ` & `Thử trong phòng` cố định ngay trên `BottomNav` (chừa `padding-bottom`); `768/1280px`: 2 cột + khu đánh giá bên dưới |

### 3.4. Quy tắc Design System bắt buộc (rà trước khi mở PR)

- Chỉ dùng token từ `FE_RendVyn/src/assets/styles/theme.css` (`bg-page`, `bg-surface`, `text-ink`, `text-muted`, `text-primary`, `text-accent-strong`, `shadow-card`, `shadow-card-hover`, `shadow-raised`, ...).
- **Cấm:** mã màu hex trực tiếp, `rgb(`, `slate-*`, `gray-*`, `shadow-sm`, `shadow-md`, `shadow-lg`.
- Icon chỉ dùng từ `lucide-react`; hiệu ứng chỉ dùng preset từ `constants/motion.ts` (`fade`, `lift`, `reveal`, `scene`, `slide-panel`, `added`) và tôn trọng `prefers-reduced-motion`.
- Mọi nút gọi API mutation có `disabled` và trạng thái loading để chống bấm đúp.
- Không đưa `useSearchParams` thiếu ranh giới `<Suspense>` khiến `next build` báo lỗi trên Next.js 16.

---

## 4. Các bước thực hiện & Lệnh kiểm chứng (Git Bash)

> **Lưu ý quy trình:** Tạo nhánh, chỉnh sửa code hoặc thêm package (nếu có) đều cần xác nhận trước. Không tự commit/push.

### Bước 1 — Tạo nhánh từ `develop`

```bash
git checkout develop && git pull origin develop
git checkout -b ui/16-public-catalog-pages
```

### Bước 2 — Cài đặt theo thứ tự

1. Khai báo types và hàm gọi API trong `catalogApi.ts`, `reviewsApi.ts`, `wishlistApi.ts` (và bổ sung query keys vào `constants/query-keys.ts`).
2. Dựng component dùng chung trong `components/catalog/`.
3. Lần lượt dựng 4 trang: `/`, `/products`, `/products/compare`, `/products/[slug]`.
4. Kiểm tra kỹ validate inline: ô tìm kiếm (`<= 100` ký tự), khoảng giá (`minPriceVnd <= maxPriceVnd`), số lượng so sánh (`2–4` sản phẩm), số lượng giỏ hàng (`1 <= qty <= availableStock`), nội dung phản hồi/báo cáo đánh giá (`5–500` ký tự).

### Bước 3 — Kiểm tra lint, build & `playwright-cli`

```bash
# Lint & build FE
pnpm --dir FE_RendVyn run lint
NEXT_PUBLIC_API_URL=/api NEXT_PUBLIC_SOCKET_URL=http://localhost:4000 API_PROXY_TARGET=http://localhost:4000 pnpm --dir FE_RendVyn run build

# Chạy dev server FE (để mở kiểm tra bằng playwright-cli)
pnpm --dir FE_RendVyn run dev
```

Mở cả 4 route (`/`, `/products`, `/products/compare`, `/products/demo-slug`) bằng skill **`playwright-cli`**:
- Kiểm tra không tràn ngang ở **`320px`** (`document.documentElement.scrollWidth <= window.innerWidth`).
- Chụp và xem bố cục ở **`375px`**, **`768px`**, **`1280px`**.
- Kiểm tra `playwright-cli console` không có lỗi runtime / hydration.
- Kiểm tra riêng ở `/products/[slug]` kích thước `375px`: thanh hành động cố định nằm khít phía trên `BottomNav`, không che nội dung cuối trang.

---

## 5. Tiêu chí hoàn thành (Checklist)

- [ ] Hoàn thành đủ 4 trang `/`, `/products`, `/products/compare`, `/products/[slug]` đúng 4 file page-spec `approved`.
- [ ] Tầng API và query keys khớp contract trong [catalog.md](../api-spec/modules/catalog.md), [reviews.md](../api-spec/modules/reviews.md), [users.md](../api-spec/modules/users.md).
- [ ] Không có dữ liệu giả hardcode trong code production; đủ trạng thái đang tải, rỗng, lỗi, `401`/`403`/`404`/`409`.
- [ ] Không dùng mã hex, `rgb(`, `slate-*`, `gray-*`, `shadow-sm/md/lg`; mọi nút mutation có `disabled` + loading.
- [ ] `playwright-cli` xác nhận không tràn ngang ở `320px`, hiển thị tốt ở `375/768/1280px`, console không lỗi; thanh hành động mobile `/products/[slug]` không che `BottomNav`.
- [ ] `pnpm --dir FE_RendVyn run lint` và `build` đều đạt.
- [ ] Đã chạy `/done-check` đạt tiêu chí trong [definition-of-done.md](../standards/definition-of-done.md).
- [ ] Có ít nhất 1 thành viên khác review và duyệt PR trước khi merge.
