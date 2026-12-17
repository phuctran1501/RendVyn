---
status: approved
updated: 2026-12-17
---

# Tích hợp AI

Tài liệu quy ước tích hợp AI cho RENDVYN theo [PRODUCT.md](../../PRODUCT.md), [STACK.md](../../STACK.md) và [ADR-0008](../dev-logs/adr/0008-ai-adapter-module.md). Quy tắc bảo mật khi gọi AI tuân thủ `.agents/rules/security.md`.

## 1. Tính năng dùng AI

| Tính năng | Story & Giai đoạn | Đầu vào | Đầu ra | Khi AI lỗi / hết giờ |
| --- | --- | --- | --- | --- |
| **Gợi ý bố trí nội thất theo ngân sách & phong cách** | `US-04` (Phase 2) | Kích thước phòng đã `CONFIRMED`, đồ `OWNED`, ngân sách `VND`, phong cách, danh sách sản phẩm/biến thể `ACTIVE` | JSON danh sách `TO_BUY` (`productId`, `variantId`, tọa độ gợi ý, tổng chi phí) | Trả cờ fallback kèm danh sách sản phẩm lọc theo danh mục & ngân sách từ PostgreSQL; người dùng tiếp tục bố trí thủ công bình thường |
| **Đề xuất sản phẩm thay thế** | `US-04` (Phase 2) | Sản phẩm hết hàng/đổi giá, kích thước còn trống, ngân sách còn lại | JSON các biến thể thay thế đang `ACTIVE` và còn `availableStock` | Gợi ý các sản phẩm `ACTIVE` cùng danh mục và khoảng giá từ DB |
| **Tìm kiếm sản phẩm bằng hình ảnh** | `US-05`, `BR-AI-01` (Phase 2/3) | Ảnh mẫu do người dùng tải lên (`<= 5 MB`) | Danh sách sản phẩm/biến thể tương đồng từ danh mục thật | Thông báo nhẹ chuyển sang tìm kiếm bằng từ khóa và bộ lọc thông thường |
| **Đánh giá chất lượng khung hình & hỗ trợ tái dựng 3D** | `US-01`, `US-02` (Phase 3) | Các khung hình đã chọn (`IMAGE_UPLOAD` / `GUIDED_SCAN`, không dùng video) | Đánh giá độ mờ/bao phủ góc nhìn, ước lượng cấu trúc phòng sơ bộ | Hướng dẫn chụp/quét lại hoặc chuyển sang `MANUAL_BUILDER` (`BR-ROOM-04`) |

## 2. Cách gọi

Mọi lời gọi tới mô hình AI được cô lập trong **`BE_RendVyn/src/modules/ai/` (`AiModule`)** theo mẫu **Adapter** (`ADR-0008`). Các module nghiệp vụ (`rooms`, `catalog`) chỉ gọi interface của `AiModule`, tuyệt đối không gọi trực tiếp SDK hay endpoint của nhà cung cấp bên ngoài.

| Mục | Giá trị |
| --- | --- |
| **Kiến trúc gọi** | Adapter Pattern trong `BE_RendVyn/src/modules/ai/` (NestJS Injectable Provider) |
| **Nhà cung cấp** | Ưu tiên Gemini API hoặc API chuẩn OpenAI-compatible *(nhà cung cấp cụ thể chốt ở mục Chưa chốt)* |
| **Biến môi trường** | `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS` *(không ghi cứng phiên bản model trong code hay tài liệu)* |
| **Thời gian chờ tối đa** | Mặc định `10.000 – 15.000 ms` cấu hình qua `AI_TIMEOUT_MS` |
| **Số lần thử lại** | Tối đa `1` lần cho lỗi mạng tạm thời (`5xx`/timeout ngắn); không retry nếu vượt rate limit |
| **Câu trả lời dự phòng** | Thông điệp tiếng Việt thân thiện (không lộ lỗi kỹ thuật) kèm kết quả fallback từ truy vấn CSDL để không gián đoạn thiết kế thủ công và mua sắm (`BR-AI-05`) |
| **Giới hạn đầu vào & tần suất** | Kiểm soát độ dài prompt/số lượng ứng viên gửi đi, bảo vệ endpoint bằng `@nestjs/throttler` |

## 3. Prompt

- Phần chỉ dẫn hệ thống (system prompt) viết cố định ở tầng `AiModule`; dữ liệu người dùng (tên phòng, phong cách, ghi chú) truyền qua trường dữ liệu tách biệt, **không** nối chuỗi thô vào system prompt để chống prompt injection.
- Mọi tính năng trả dữ liệu có cấu trúc phải ép AI xuất **JSON theo schema** và kiểm tra lại bằng `class-validator` / `zod` trước khi sử dụng. Sai schema thì lập tức chuyển sang phương án dự phòng.
- Prompt dài lưu trong thư mục riêng của `BE_RendVyn/src/modules/ai/prompts/` để dễ kiểm soát phiên bản và review.

## 4. Kiểm tra kết quả

- **Bắt buộc đối chiếu CSDL thật (`BR-AI-02`):** Mọi `productId` / `variantId` do AI trả về phải được truy vấn kiểm tra lại trong PostgreSQL (`Product.status = ACTIVE`, `ProductVariant.status = ACTIVE`, `availableStock > 0`, khớp kích thước phòng đã `CONFIRMED`). Loại bỏ ngay mọi mã giả hoặc sản phẩm không hợp lệ trước khi trả về FE.
- **Không tự khẳng định kích thước (`BR-AI-03`):** Kích thước/cấu trúc ước lượng từ ảnh ở Phase 3 chỉ ở trạng thái `PENDING_CONFIRMATION`; chỉ dùng để kiểm tra va chạm sau khi `CUSTOMER` xác nhận sang `CONFIRMED`.
- **Không tự thực hiện giao dịch:** AI chỉ gợi ý phương án; không tự thêm vào giỏ hàng, đặt hàng hay trừ tồn kho thay người dùng.
- **An toàn log:** Chỉ ghi log thời gian phản hồi, tên nhà cung cấp, `requestId` và mã lỗi; không ghi `AI_API_KEY`, nội dung riêng tư hoặc ảnh quét phòng của khách.

## 5. Kiểm thử

- Trong bộ test tự động **Jest + Supertest** (và khi dev offline không có key), `AiModule` dùng **Mock Adapter** (chạy deterministic, không gọi mạng thật và không tốn chi phí API).
- Bắt buộc có test cho các kịch bản: AI trả về thành công, AI quá thời gian (`AI_TIMEOUT_MS`), AI trả lỗi `5xx`, AI trả sai JSON schema, và AI trả về `productId` không tồn tại hoặc đã `INACTIVE` (hệ thống phải lọc bỏ/fallback an toàn).

## Chưa chốt

- Nhà cung cấp AI chính thức (Gemini API vs OpenAI-compatible cụ thể) và ngưỡng `throttler` cho route AI (Phase 2).
- Cơ chế lưu và truy vấn vector đặc trưng cho tìm kiếm hình ảnh (`pgvector` trên PostgreSQL hay embedding qua API, Phase 2/3).
- Công nghệ/mô hình tái dựng không gian 3D từ khung hình `Image Upload` & `Guided Room Scan` (Phase 3).
