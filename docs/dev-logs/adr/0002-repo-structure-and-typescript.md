---
status: accepted
date: 2026-12-16
deciders: Owner (RENDVYN)
supersedes:
---

# ADR-0002: Tách 2 project riêng (FE/BE) và dùng TypeScript

## Bối cảnh

RENDVYN là dự án cá nhân phục vụ đồ án thực tập doanh nghiệp và portfolio vị trí Backend Developer. Nghiệp vụ hiện tại gồm 66 business rules, 16 enum và luồng thương mại điện tử đa nhà bán hàng phức tạp. Cần một cấu trúc rõ ràng giữa frontend và backend, đồng thời hạn chế lỗi kiểu dữ liệu khi dự án phát triển qua nhiều giai đoạn.

## Các phương án

1. **2 project riêng (`FE_RendVyn/`, `BE_RendVyn/`) dùng TypeScript**
   - Ưu: Tách rạch ròi ranh giới FE/BE để chứng minh năng lực backend; TypeScript bắt lỗi kiểu sớm và giúp agent đọc hiểu DTO/contract chính xác hơn.
   - Nhược: Không tự động chia sẻ type hay enum giữa FE và BE, phải giữ khớp qua tài liệu `enum.md` và `api-spec.md`.
2. **Monorepo có workspaces dùng TypeScript**
   - Ưu: Chia sẻ được type, hằng số, validator giữa FE và BE.
   - Nhược: Cấu hình build, deploy tách rời lên Vercel/Render và CI phức tạp hơn.
3. **2 project riêng dùng JavaScript (preset mặc định)**
   - Ưu: Viết nhanh ở giai đoạn đầu, không cần bước biên dịch BE.
   - Nhược: Lỗi kiểu dữ liệu chỉ lộ khi chạy thực tế, khó bảo trì khi nghiệp vụ lớn.

## Quyết định

Chọn **2 project npm/pnpm riêng (`FE_RendVyn/` và `BE_RendVyn/`) dùng TypeScript cho cả Frontend và Backend** để tách biệt ranh giới backend phục vụ portfolio và kiểm soát chặt chẽ kiểu dữ liệu.

## Hệ quả

- **Được:** Ranh giới FE và BE rõ ràng, deploy độc lập trên Vercel và Render, an toàn kiểu dữ liệu xuyên suốt các tầng.
- **Mất hoặc rủi ro:** Phải duy trì đồng bộ hằng số/enum và schema request-response giữa FE và BE bằng tay qua tài liệu chuẩn.
- **Việc phải làm theo:** Cập nhật `STACK.md`; quy định nguyên tắc đồng bộ enum/API trong `.agents/rules/` ở Giai đoạn 4.
