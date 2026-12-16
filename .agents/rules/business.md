---
trigger: glob
globs: "BE_*/src/modules/*/domain/**, BE_*/src/modules/*/application/**, BE_*/test/**, FE_*/src/app/**"
description: Cách áp dụng quy tắc nghiệp vụ RENDVYN khi viết domain, command/query handler, DTO, test và trang có nghiệp vụ.
---

# Quy tắc nghiệp vụ

Nguồn chuẩn: `docs/business/business-rules.md`. Trạng thái & enum: `docs/business/enum.md`. Bối cảnh: `PRODUCT.md`.

## Cách áp dụng

- Trước khi viết code `domain/`, `application/`, test hoặc trang có nghiệp vụ, đọc nhóm quy tắc liên quan trong `docs/business/business-rules.md`.
- Chỉ code theo quy tắc trong tài liệu đã `status: approved`. *(Lưu ý: hiện bộ tài liệu Giai đoạn 1–3 đang ở `status: draft`; phải hỏi xác nhận hoặc chờ người dùng duyệt trước khi triển khai code chính thức.)*
- Quy tắc nằm trong mục "Chưa chốt" thì **không tự quyết**. Hỏi người dùng trước khi làm.
- Ghi mã `BR-...` trong comment ở chỗ thực thi quy tắc phức tạp và trong mô tả test.
- Thấy code hiện tại trái quy tắc đã duyệt thì báo, không tự sửa ngoài phạm vi được giao.
- Quy tắc kiểm tra ở BE (`CommandHandler` / `Domain` / `DTO`). FE chỉ kiểm tra sớm để cải thiện UX, không thay thế BE.

## Quy tắc quan trọng nhất

- **BR-DATA-01 & BR-DATA-02 (Không dùng video):** Tuyệt đối không cho phép upload hoặc lưu trữ file video ở mọi giai đoạn; ảnh quét phòng chỉ lưu tạm (`STORED_TEMPORARILY`) và tự động xóa (`PURGED`) khi hết TTL.
- **BR-DATA-03 (Riêng tư mặc định):** Mọi `RoomSpace` và `ScanImage` của `CUSTOMER` luôn riêng tư trong MVP, chỉ chủ sở hữu truy cập được (`403` nếu truy cập trái phép).
- **BR-ROOM-05 (Xác nhận kích thước phòng):** Không cho phép kiểm tra tương thích vật lý/va chạm cho đến khi `CUSTOMER` xác nhận kích thước sang `RoomSpaceStatus = CONFIRMED` (chặn `409`).
- **BR-AI-02, BR-AI-03 & BR-AI-05 (Giới hạn AI):** AI chỉ được gợi ý `Product`/`ProductVariant` có thật và đang `ACTIVE` (đối chiếu lại DB); không tự khẳng định kích thước tuyệt đối; AI lỗi/không khả dụng không được làm gián đoạn TMĐT và thiết kế thủ công.
- **BR-SPATIAL-01 & BR-SPATIAL-02 (`OWNED` vs `TO_BUY`):** Chỉ đồ `TO_BUY` liên kết với `ProductVariant` thật và cộng vào tổng chi phí mua; đồ `OWNED` là khối hình đại diện theo kích thước.
- **BR-CATALOG-06 (Kiểm duyệt sản phẩm):** Sản phẩm `ACTIVE` chỉ quay về `PENDING_REVIEW` khi `SELLER` sửa hình ảnh, mô hình 3D hoặc kích thước; sửa giá hoặc tồn kho không ẩn sản phẩm.
- **BR-INV-01, BR-INV-03, BR-INV-04 & BR-INV-05 (Tồn kho giữ chỗ):** Luôn tính `availableStock = totalStock - reservedStock`; giữ `reservedStock` ngay khi tạo đơn (`COD` & `ONLINE_SANDBOX`), nhả khi hủy trước `SHIPPING` hoặc `EXPIRED`, trừ `totalStock` khi `SHIPPING`, và chỉ cộng lại `totalStock` khi hàng thực tế hoàn về (`RETURNED_TO_SELLER` / `ITEM_RETURNED`).
- **BR-ORDER-01, BR-ORDER-04 & BR-ORDER-07 (Tách đơn & hiển thị):** Checkout tự tách đơn theo từng `SELLER` kèm chống trùng `Unique(customerId, idempotencyKey, shopId)` và snapshot giá/`allocatedDiscount`; đơn `ONLINE_SANDBOX` chỉ hiển thị cho `SELLER` sau khi `PaymentStatus = PAID`.
- **BR-PROMO-04 (Mã giảm giá & hoàn tiền từng món):** Tối đa `1 SHOP` mỗi shop + `1 PLATFORM` mỗi lượt checkout; phân bổ giảm giá xuống từng `OrderItem` (`allocatedDiscountVnd`), hoàn tiền một món bằng `subtotalVnd - allocatedDiscountVnd`.
- **BR-PAY-01, BR-PAY-02 & BR-PAY-05 (Thanh toán & hoàn tiền):** `ONLINE_SANDBOX` dùng 1 giao dịch chung cho lượt checkout, `COD` dùng 1 giao dịch riêng mỗi đơn con (`PAID` khi `DELIVERED`); `PaymentStatus` độc lập với `OrderStatus`; chống trùng webhook qua `ProcessedWebhookEvent`.
- **BR-ORDER-10 (Tự động hoàn thành & tranh chấp):** Đang có `ReturnRequest`/`Dispute` mở thì tạm dừng đếm `N` ngày tự `COMPLETED`; nếu `ReturnRequest` bị `REJECTED`, giữ thêm `K` ngày để mở tranh chấp.
- **BR-NOTIF-02 (Chống spam chuông):** Phân tách 3 kênh: Toast/UI tức thời (giỏ hàng, đặt hàng, tiến trình phòng 3D), Badge đếm Dashboard (`PENDING_REVIEW`, `REPORTED`), và Chuông thông báo (`12` mã `NotificationType` lưu CSDL; `ORDER_CANCELLED` chỉ gửi cho bên còn lại).
