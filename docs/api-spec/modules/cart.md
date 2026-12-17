---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `cart`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-CART-01`..`03`, `BR-INV-02`, `BR-ORDER-12`, `BR-SPATIAL-05`, story `US-11` và bảng `Cart`, `CartItem` trong [database-design.md](../../database/database-design.md).

---

## GET /api/cart

- **Quyền:** `CUSTOMER` (chủ sở hữu giỏ hàng)
- **Mục tiêu:** Lấy toàn bộ giỏ hàng phân nhóm theo từng `SELLER`, đính kèm giá bán hiện tại, `availableStock`, trạng thái sản phẩm/biến thể và cảnh báo nếu có món hết hàng hoặc ngừng bán.

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "",
  "data": {
    "cartId": "uuid-cart",
    "groups": [
      {
        "shop": { "id": "uuid-shop", "name": "Nội Thất Bắc Âu", "slug": "noi-that-bac-au", "provinceCode": "79" },
        "items": [
          {
            "id": "uuid-cart-item",
            "variantId": "uuid-variant",
            "productId": "uuid-product",
            "productName": "Sofa băng vải bố 3 chỗ Nord",
            "productSlug": "sofa-bang-vai-bo-3-cho-nord",
            "thumbnailUrl": "https://res.cloudinary.com/.../1.webp",
            "color": "Xám nhạt",
            "material": "Vải bố & gỗ sồi",
            "dimensionsCm": { "widthCm": 210, "depthCm": 88, "heightCm": 78 },
            "unitPriceVnd": 6900000,
            "quantity": 1,
            "availableStock": 12,
            "isAvailable": true,
            "unavailableReason": null,
            "sourceRoomDesignId": null
          }
        ]
      }
    ],
    "totalItemCount": 1
  }
}
```

**Bảng mã lỗi:** `401`, `403`.

---

## POST /api/cart/items

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Thêm biến thể sản phẩm `ACTIVE` vào giỏ (gộp cộng dồn nếu đã có trong giỏ). Chặn `403` nếu `SELLER` tự thêm sản phẩm thuộc chính shop của mình (`BR-ORDER-12`); chặn `409` nếu vượt `availableStock`.

**Request Body:**

```json
{
  "variantId": "uuid-variant",
  "quantity": 2
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `variantId` | `UUID` | Bắt buộc |
| `quantity` | `number` | Bắt buộc, số nguyên `>= 1` |

**Response thành công (`201`):** trả về bản ghi `CartItem` sau khi thêm/gộp.

**Bảng mã lỗi:** `400` (`quantity < 1`), `401`, `403` (`SELF_PURCHASE_FORBIDDEN` khi mua hàng của shop mình), `404` (biến thể không tồn tại/ngừng bán), `409` (`OUT_OF_STOCK` kèm số lượng `availableStock` còn lại).

---

## POST /api/cart/from-design

- **Quyền:** `CUSTOMER` (chủ sở hữu cả giỏ hàng và `RoomDesign`)
- **Mục tiêu:** Chuyển toàn bộ hoặc danh sách chỉ định các món `DesignItemOwnership = TO_BUY` đang `ACTIVE` từ một `RoomDesign` vào giỏ hàng (`BR-SPATIAL-05`), bỏ qua đồ `OWNED`.

**Request Body:**

```json
{
  "roomDesignId": "uuid-room-design",
  "designItemIds": ["uuid-item-1", "uuid-item-2"]
}
```

| Trường | Kiểu | Ràng buộc |
| --- | --- | --- |
| `roomDesignId` | `UUID` | Bắt buộc, phải thuộc `currentUser.id` |
| `designItemIds` | `UUID[]?` | Tùy chọn; nếu bỏ trống thì chuyển toàn bộ món `TO_BUY` trong bản thiết kế |

**Response thành công (`201`):** `{ "addedCount": 2, "skippedUnavailable": [] }`

**Bảng mã lỗi:** `400`, `401`, `403` (thiết kế không phải của mình hoặc tự mua hàng shop mình), `404`, `409` (`OUT_OF_STOCK`).

---

## PATCH /api/cart/items/:id

- **Quyền:** `CUSTOMER` (chủ sở hữu `cartItem.cart.userId === currentUser.id`)
- **Mục tiêu:** Cập nhật số lượng hoặc đổi biến thể khác của cùng sản phẩm trong giỏ.

**Params:** `id` (`UUID` của `CartItem`)  
**Request Body:** `{ "quantity": 3, "variantId": "uuid-variant-other" }` (ít nhất 1 trường)

**Response thành công (`200`):** bản ghi `CartItem` sau cập nhật.  
**Bảng mã lỗi:** `400`, `401`, `403`, `404`, `409` (`OUT_OF_STOCK`).

---

## DELETE /api/cart/items/:id

- **Quyền:** `CUSTOMER` (chủ sở hữu)
- **Mục tiêu:** Xóa dòng sản phẩm khỏi giỏ hàng.

**Params:** `id` (`UUID` của `CartItem`)  
**Response thành công (`200`):** `{ "success": true, "message": "Đã xóa sản phẩm khỏi giỏ hàng", "data": null }`  
**Bảng mã lỗi:** `401`, `403`, `404`.
