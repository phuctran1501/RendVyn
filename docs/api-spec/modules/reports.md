---
status: approved
updated: 2026-12-17
---

# Đặc tả API chi tiết: Module `reports`

Tham chiếu [api-conventions.md](../api-conventions.md), quy tắc `BR-REPORT-01`, `BR-REPORT-02`, `BR-NOTIF-02`, story `US-19`. Không lưu bảng thống kê rời; truy vấn tổng hợp trực tiếp từ CSDL.

---

## GET /api/seller/reports/overview

- **Quyền:** `SELLER` (chủ sở hữu cửa hàng)
- **Mục tiêu:** Trả về doanh thu (chỉ tính đơn hợp lệ đã thanh toán hoặc `COMPLETED`), số đơn theo trạng thái, top sản phẩm bán chạy và danh sách biến thể sắp hết tồn kho thuộc cửa hàng của `SELLER`.

**Query:** `from` (`ISO 8601 UTC?`, mặc định 30 ngày gần nhất), `to` (`ISO 8601 UTC?`).

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "",
  "data": {
    "kpis": {
      "totalRevenueVnd": 48500000,
      "totalOrders": 18,
      "pendingOrders": 3,
      "completedOrders": 12,
      "lowStockVariantsCount": 4
    },
    "topProducts": [
      { "productId": "uuid-product", "name": "Sofa băng Nord", "soldQuantity": 7, "revenueVnd": 48300000 }
    ],
    "lowStockVariants": [
      { "variantId": "uuid-variant", "productId": "uuid-product", "productName": "Bàn trà Oval", "sku": "OVAL-01", "availableStock": 2 }
    ]
  }
}
```

**Bảng mã lỗi:** `400` (`from > to`), `401`, `403`.

---

## GET /api/admin/reports/overview

- **Quyền:** `ADMIN`
- **Mục tiêu:** Thống kê toàn nền tảng (người dùng, cửa hàng, sản phẩm, đơn hàng, GMV) kèm **badge đếm trực tiếp** số bản ghi chờ kiểm duyệt (`pendingReviewProductsCount`, `reportedReviewsCount`, `pendingShopsCount`, `openDisputesCount`) theo `BR-NOTIF-02`.

**Query:** `from` (`ISO 8601 UTC?`), `to` (`ISO 8601 UTC?`).

**Response thành công (`200`):**

```json
{
  "success": true,
  "message": "",
  "data": {
    "kpis": {
      "totalUsers": 120,
      "approvedShops": 14,
      "activeProducts": 230,
      "totalOrders": 96,
      "gmvVnd": 312000000
    },
    "moderationBadges": {
      "pendingReviewProductsCount": 5,
      "reportedReviewsCount": 2,
      "pendingShopsCount": 3,
      "openDisputesCount": 1
    }
  }
}
```

**Bảng mã lỗi:** `400` (`from > to`), `401`, `403`.
