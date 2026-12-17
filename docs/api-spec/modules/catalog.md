---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `catalog`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-CATALOG-01`..`07`, `BR-INV-01`, `BR-AI-01`, story `US-08`, `US-09` và các bảng `Category`, `Brand`, `Product`, `ProductVariant`, `ProductMedia` trong [database-design.md](../../database/database-design.md).

---

## GET /api/categories

- **Quyền:** Công khai (`GUEST`+)
- **Mục tiêu:** Lấy danh sách danh mục đang `isActive = true` (dạng phẳng hoặc cây cha/con).

**Query:** `includeInactive` (`boolean?`, chỉ `ADMIN` dùng nếu `true`).

**Response thành công (`200`):** `{ items: [{ id, parentId, name, slug, isActive }] }` (hoặc mảng danh mục).

---

## POST /api/admin/categories

- **Quyền:** `ADMIN`
- **Mục tiêu:** Tạo danh mục sản phẩm mới.

**Request Body:** `{ "name": "Sofa & Ghế thư giãn", "parentId": null, "isActive": true }` (`name` bắt buộc `2–80` ký tự, tự sinh `slug` hoặc nhận `slug`).

**Response thành công (`201`):** trả về bản ghi `Category`.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404` (`parentId` không tồn tại), `409` (trùng `slug`).

---

## PATCH /api/admin/categories/:id

- **Quyền:** `ADMIN`
- **Mục tiêu:** Cập nhật tên, danh mục cha, `isActive`.

**Params:** `id` (`UUID`)  
**Request Body:** `{ "name": "...", "parentId": "...", "isActive": true }`  
**Response thành công (`200`):** bản ghi `Category` mới.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409`.

---

## DELETE /api/admin/categories/:id

- **Quyền:** `ADMIN`
- **Mục tiêu:** Xóa danh mục khi chưa có sản phẩm hoặc danh mục con tham chiếu.

**Params:** `id` (`UUID`)  
**Response thành công (`200`):** `{ "success": true, "message": "Đã xóa danh mục", "data": null }`  
**Bảng mã lỗi:** `401`, `403`, `404`, `409` (`CATEGORY_IN_USE`).

---

## GET /api/brands

- **Quyền:** Công khai (`GUEST`+)
- **Mục tiêu:** Lấy danh sách thương hiệu sản phẩm dùng chung.

**Response thành công (`200`):** mảng `[{ id, name, slug, logoUrl }]`.

---

## POST /api/admin/brands

- **Quyền:** `ADMIN`
- **Request Body:** `{ "name": "Baya Studio", "logoUrl": "https://res.cloudinary.com/.../brand.webp" }`
- **Response thành công (`201`):** bản ghi `Brand`.
- **Bảng mã lỗi:** `400`, `401`, `403`, `409` (trùng tên/slug).

---

## PATCH /api/admin/brands/:id

- **Quyền:** `ADMIN`
- **Params:** `id` (`UUID`)
- **Request Body:** `{ "name": "...", "logoUrl": "..." }`
- **Response thành công (`200`):** bản ghi `Brand` mới.
- **Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409`.

---

## DELETE /api/admin/brands/:id

- **Quyền:** `ADMIN`
- **Params:** `id` (`UUID`)
- **Response thành công (`200`):** `{ "success": true, "message": "Đã xóa thương hiệu", "data": null }`
- **Bảng mã lỗi:** `401`, `403`, `404`, `409` (đang có sản phẩm gắn thương hiệu).

---

## GET /api/products

- **Quyền:** Công khai (`GUEST`+)
- **Mục tiêu:** Tìm kiếm (PostgreSQL FTS/`pg_trgm`), lọc, sắp xếp và phân trang sản phẩm đang `ProductStatus = ACTIVE` thuộc cửa hàng `APPROVED`.

**Query:** `page` (`1`), `limit` (`12`, max `100`), `q` (từ khóa), `categoryId`, `brandId`, `shopSlug`, `minPriceVnd`, `maxPriceVnd`, `maxWidthCm`, `maxDepthCm`, `maxHeightCm`, `styleTag`, `sort` (`newest` | `price_asc` | `price_desc` | `popular`).

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "",
  "data": {
    "items": [
      {
        "id": "uuid-product",
        "name": "Sofa băng vải bố 3 chỗ Nord",
        "slug": "sofa-bang-vai-bo-3-cho-nord",
        "thumbnailUrl": "https://res.cloudinary.com/.../sofa.webp",
        "minPriceVnd": 6900000,
        "maxPriceVnd": 7500000,
        "dimensionsCm": { "widthCm": 210, "depthCm": 88, "heightCm": 78 },
        "isInStock": true,
        "averageRating": 4.9,
        "reviewCount": 14,
        "shop": { "id": "uuid-shop", "name": "Nội Thất Bắc Âu", "slug": "noi-that-bac-au" }
      }
    ],
    "pagination": { "page": 1, "limit": 12, "total": 45, "totalPages": 4 }
  }
}
```

*(Lưu ý `isInStock` được suy ra động: tổng `availableStock = totalStock - reservedStock` của các biến thể `ACTIVE` `> 0` theo `BR-CATALOG-07`.)*

**Bảng mã lỗi:** `400` (`minPriceVnd > maxPriceVnd` hoặc filter sai kiểu).

---

## GET /api/products/compare

- **Quyền:** Công khai (`GUEST`+)
- **Mục tiêu:** Trả về chi tiết tối đa `4` sản phẩm `ACTIVE` để so sánh song song thông số kích thước, biến thể và giá bán.

**Query:** `ids` (chuỗi UUID cách nhau bởi dấu phẩy, từ `2` đến `4` UUID).

**Response thành công (`200`):** trả về mảng các sản phẩm kèm `variants` (`color`, `material`, `widthCm`, `depthCm`, `heightCm`, `priceVnd`, `availableStock`), `shop`, `averageRating`.

**Bảng mã lỗi:** `400` (`< 2` hoặc `> 4` UUID hợp lệ).

---

## POST /api/products/image-search

- **Quyền:** Công khai / `CUSTOMER` *(Phase 2/3 — đi qua `AiModule`)*
- **Mục tiêu:** Nhận ảnh nội thất (`multipart/form-data`, field `image`, `<= 5 MB`, JPEG/PNG/WebP), trả về danh sách sản phẩm `ACTIVE` tương đồng về phong cách/loại đồ.

**Response thành công (`200`):** `{ "items": [...], "aiFallbackUsed": false }`.

**Bảng mã lỗi:** `400` (sai định dạng ảnh), `413` (`> 5 MB`), `503` (AI không khả dụng — FE hiển thị gợi ý tìm theo từ khóa).

---

## GET /api/products/:slug

- **Quyền:** Công khai (`GUEST`+)
- **Mục tiêu:** Xem chi tiết 1 sản phẩm `ACTIVE` (thuộc shop `APPROVED`), toàn bộ ảnh, mô hình 3D và danh sách biến thể `ACTIVE` kèm `availableStock`.

**Params:** `slug` (`string`)

**Response thành công (`200`):** trả về `{ id, name, slug, description, styleTags, category, brand, shop, media: [{ id, mediaType, url, sortOrder, variantId }], variants: [{ id, sku, color, material, widthCm, depthCm, heightCm, priceVnd, availableStock, status }], averageRating, reviewCount }`.

**Bảng mã lỗi:** `404` (sản phẩm không tồn tại, chưa `ACTIVE` hoặc shop đang `SUSPENDED`).

---

## GET /api/seller/products

- **Quyền:** `SELLER` (chủ sở hữu shop)
- **Mục tiêu:** Danh sách tất cả sản phẩm thuộc cửa hàng của chính `SELLER` (mọi trạng thái `ProductStatus`).

**Query:** `page`, `limit`, `status` (`ProductStatus?`), `search`.

**Response thành công (`200`):** `{ items: [{ id, name, slug, status, rejectionReason, isInStock, totalAvailableStock, variantCount, minPriceVnd, updatedAt }], pagination }`.

**Bảng mã lỗi:** `401`, `403`.

---

## GET /api/seller/products/:id

- **Quyền:** `SELLER` (chủ sở hữu `product.shop.ownerId === currentUser.id`)
- **Mục tiêu:** Xem đầy đủ thông tin chỉnh sửa sản phẩm (mọi trạng thái), toàn bộ biến thể kể cả `INACTIVE` với `totalStock` và `reservedStock`, cùng danh sách media/3D.

**Params:** `id` (`UUID`)  
**Response thành công (`200`):** object chi tiết sản phẩm gồm `variants` (`totalStock`, `reservedStock`, `availableStock`, `status`) và `media`.  
**Bảng mã lỗi:** `401`, `403` (sản phẩm của shop khác), `404`.

---

## POST /api/seller/products

- **Quyền:** `SELLER` (bắt buộc shop `APPROVED`)
- **Mục tiêu:** Tạo sản phẩm mới ở trạng thái `PENDING_REVIEW`, gồm ít nhất 1 biến thể và ảnh/mô hình 3D dùng chung.

**Request Body:**

```json
{
  "categoryId": "uuid-category",
  "brandId": "uuid-brand",
  "name": "Sofa băng vải bố 3 chỗ Nord",
  "description": "Khung gỗ sồi tự nhiên, nệm mút D40",
  "styleTags": ["minimalist", "scandinavian"],
  "variants": [
    {
      "sku": "NORD-SF-GRY-210",
      "color": "Xám nhạt",
      "material": "Vải bố & gỗ sồi",
      "widthCm": 210,
      "depthCm": 88,
      "heightCm": 78,
      "priceVnd": 6900000,
      "totalStock": 12
    }
  ],
  "media": [
    { "mediaType": "IMAGE", "url": "https://res.cloudinary.com/.../1.webp", "sortOrder": 0 },
    { "mediaType": "MODEL_3D", "url": "https://cdn.example.com/models/sofa.glb", "sortOrder": 1 }
  ]
}
```

**Response thành công (`201`):** trả về sản phẩm vừa tạo với `status: "PENDING_REVIEW"`.  
**Bảng mã lỗi:** `400` (thiếu biến thể, `priceVnd <= 0`, kích thước `<= 0`), `401`, `403` (shop chưa `APPROVED` hoặc `SUSPENDED`), `409` (trùng SKU).

---

## PATCH /api/seller/products/:id

- **Quyền:** `SELLER` (chủ sở hữu, shop `APPROVED`)
- **Mục tiêu:** Cập nhật thông tin sản phẩm. Nếu có thay đổi `media` (ảnh, mô hình 3D) hoặc kích thước thì chuyển sản phẩm sang `PENDING_REVIEW` (`BR-CATALOG-06`); nếu chỉ sửa tên/mô tả/thẻ phong cách (hoặc sửa lại sản phẩm đang `REJECTED` gửi duyệt) thì xử lý tương ứng.

**Params:** `id` (`UUID`)  
**Request Body:** các trường tùy chọn của sản phẩm (`categoryId`, `brandId`, `name`, `description`, `styleTags`, `media`).  
**Response thành công (`200`):** bản ghi sản phẩm sau cập nhật.  
**Bảng mã lỗi:** `400`, `401`, `403` (shop `SUSPENDED` hoặc không phải chủ sở hữu), `404`.

---

## PATCH /api/seller/products/:id/variants/:variantId

- **Quyền:** `SELLER` (chủ sở hữu, shop `APPROVED`)
- **Mục tiêu:** Cập nhật 1 biến thể (`priceVnd`, `totalStock`, `status`, màu/chất liệu/kích thước). Chỉ cập nhật `priceVnd`, `totalStock` hoặc `status` **không** làm sản phẩm `ACTIVE` chuyển về `PENDING_REVIEW`; chỉ sửa kích thước biến thể mới đưa về `PENDING_REVIEW`.

**Params:** `id` (`UUID`), `variantId` (`UUID`)  
**Request Body:** `{ "priceVnd": 7200000, "totalStock": 15, "status": "ACTIVE" }`

**Response thành công (`200`):** bản ghi `ProductVariant` sau cập nhật kèm `availableStock`.  
**Bảng mã lỗi:** `400` (`priceVnd <= 0`), `401`, `403`, `404`, `409` (`totalStock < reservedStock`).

---

## DELETE /api/seller/products/:id

- **Quyền:** `SELLER` (chủ sở hữu)
- **Mục tiêu:** Ẩn sản phẩm (`INACTIVE`) hoặc ngừng kinh doanh (`DISCONTINUED`, theo query/body `mode`), giữ lại toàn bộ lịch sử đơn cũ.

**Params:** `id` (`UUID`)  
**Query:** `mode` (`INACTIVE` mặc định | `DISCONTINUED`)  
**Response thành công (`200`):** `{ "success": true, "message": "Đã cập nhật trạng thái sản phẩm", "data": { "id": "uuid-product", "status": "INACTIVE" } }`  
**Bảng mã lỗi:** `401`, `403`, `404`, `409` (đã `DISCONTINUED` từ trước).

---

## GET /api/admin/products

- **Quyền:** `ADMIN`
- **Mục tiêu:** Danh sách sản phẩm cần kiểm duyệt hoặc toàn sàn (`ProductStatus`, `shopId`, `search`).

**Query:** `page`, `limit`, `status` (`ProductStatus?`), `shopId`, `search`.  
**Response thành công (`200`):** `{ items: [...], pagination }`.  
**Bảng mã lỗi:** `401`, `403`.

---

## GET /api/admin/products/:id

- **Quyền:** `ADMIN`
- **Mục tiêu:** Xem chi tiết đầy đủ sản phẩm gồm ảnh, mô hình 3D, kích thước khai báo và thông tin đối chiếu khối bao (bounding box) để kiểm duyệt.

**Params:** `id` (`UUID`)  
**Response thành công (`200`):** trả về chi tiết `Product` + `variants` + `media` + `shop`.  
**Bảng mã lỗi:** `401`, `403`, `404`.

---

## PATCH /api/admin/products/:id/review

- **Quyền:** `ADMIN`
- **Mục tiêu:** Kiểm duyệt sản phẩm từ `PENDING_REVIEW` sang `ACTIVE` hoặc `REJECTED` (bắt buộc lý do khi từ chối), đồng thời tạo thông báo `PRODUCT_APPROVAL_UPDATED` cho `SELLER`.

**Params:** `id` (`UUID`)  
**Request Body:** `{ "status": "ACTIVE", "rejectionReason": null }` (bắt buộc `rejectionReason` `10–500` ký tự khi `REJECTED`).  
**Response thành công (`200`):** bản ghi `Product` sau kiểm duyệt.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409` (sản phẩm không ở `PENDING_REVIEW`).
