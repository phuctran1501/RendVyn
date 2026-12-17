---
status: accepted
date: 2026-12-16
deciders: Owner (RENDVYN)
supersedes:
---

# ADR-0008: Thiết kế AiModule dạng adapter kèm fallback khi lỗi

## Bối cảnh

RENDVYN dùng AI để gợi ý bố trí nội thất theo kích thước phòng và ngân sách ở Phase 2 (chỉ được gợi ý sản phẩm có thật trên sàn), và dự kiến phân tích ảnh quét phòng ở Phase 3. Theo ràng buộc nghiệp vụ, khi AI gặp sự cố hoặc không khả dụng, hệ thống không được làm gián đoạn các chức năng thương mại điện tử thông thường và thiết kế thủ công.

## Các phương án

1. **Tạo `AiModule` dạng adapter trong BE (ưu tiên Gemini API / OpenAI-compatible, có timeout, structured output JSON và fallback); phần AI vision/3D Phase 3 quyết định sau**
   - Ưu: Tách biệt phần tích hợp AI sau một interface chung, dễ thay đổi nhà cung cấp mà không sửa service nghiệp vụ; kiểm soát timeout, validate kết quả trả về (chỉ map tới `productId`/`variantId` thật trong DB) và trả về phương án dự phòng an toàn khi lỗi.
   - Nhược: Phải tự thiết kế lớp trừu tượng và bộ lọc kiểm chứng đầu ra của AI.
2. **Gọi thẳng SDK của một nhà cung cấp AI cụ thể trong service**
   - Ưu: Ít code bọc ban đầu.
   - Nhược: Khó đổi nhà cung cấp, dễ rò rỉ logic AI vào nghiệp vụ cốt lõi.
3. **Chưa tích hợp lớp AI trong kiến trúc BE hiện tại**
   - Ưu: Giảm phạm vi Phase 1.
   - Nhược: Thiếu khung sẵn sàng cho Phase 2 (trọng tâm demo Spatial Commerce + AI).

## Quyết định

Chọn **xây dựng `AiModule` dạng adapter trong NestJS BE** (ưu tiên hướng **Gemini API hoặc chuẩn OpenAI-compatible**), bắt buộc có timeout, structured output JSON và cơ chế fallback. Nhà cung cấp cụ thể và giải pháp AI vision/3D cho Phase 3 sẽ chốt sau.

## Hệ quả

- **Được:** Nghiệp vụ thương mại điện tử tách biệt an toàn khỏi lỗi của AI; dễ chuyển đổi model/nhà cung cấp khi cần.
- **Mất hoặc rủi ro:** Cần định nghĩa rõ hợp đồng dữ liệu đầu vào/ra cho `AiModule` ở Giai đoạn 3 và tài liệu `docs/ai-integration/ai-integration.md`.
- **Việc phải làm theo:** Cập nhật `STACK.md`; ghi nhà cung cấp AI cụ thể và AI vision/3D Phase 3 vào mục Chưa chốt.
