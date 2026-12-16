---
status: proposed
date: 2026-12-16
deciders: Owner (RENDVYN)
supersedes:
---

# ADR-0003: Dùng Next.js (App Router) cho Frontend

## Bối cảnh

RENDVYN là nền tảng thương mại điện tử đa nhà bán hàng kết hợp trải nghiệm không gian 3D (Spatial Commerce) trên trình duyệt desktop và mobile. Nền tảng cần hiển thị danh mục sản phẩm công khai cho khách vãng lai (`GUEST`), đồng thời giao tiếp hoàn toàn với backend NestJS độc lập.

## Các phương án

1. **Next.js (App Router, TypeScript) chỉ đóng vai trò FE gọi REST API từ BE**
   - Ưu: Hệ sinh thái React mạnh, routing theo thư mục rõ ràng, hỗ trợ tối ưu hiệu năng/SEO cho trang sản phẩm và cửa hàng nếu cần về sau, deploy thuận tiện lên Vercel.
   - Nhược: Cần kỷ luật không viết logic nghiệp vụ backend vào Next.js API Routes / Server Actions truy cập DB trực tiếp.
2. **React 19 + Vite (SPA, React Router 7) theo preset**
   - Ưu: Nhẹ, đơn giản, không có ranh giới server/client component.
   - Nhược: Toàn bộ là client-side rendering, ít hỗ trợ tối ưu trang công khai cho e-commerce.
3. **Vue 3 + Vite**
   - Ưu: Cú pháp gọn, build nhanh.
   - Nhược: Khác hệ sinh thái React của preset và đội ngũ thư viện UI/3D xoay quanh React.

## Quyết định

Chọn **Next.js (App Router, TypeScript)** kết hợp `Tailwind CSS 4`, `TanStack Query 5`, `axios`, `react-hook-form` + `zod`, `lucide-react`, `framer-motion`, `dayjs`. Next.js chỉ gọi REST API từ `BE_RendVyn/`, không tự xử lý nghiệp vụ backend.

## Hệ quả

- **Được:** Giao diện tách biệt khỏi BE, tận dụng App Router và hệ sinh thái React, triển khai mượt trên Vercel.
- **Mất hoặc rủi ro:** Cần phân biệt rõ Server Component và Client Component (đặc biệt cho phần render 3D và camera ở Phase 2/3). Thư viện 3D và thư viện UI component chưa chốt ở giai đoạn này.
- **Việc phải làm theo:** Cập nhật `STACK.md` (bỏ `React Router 7`); đưa thư viện 3D và UI FE vào mục Chưa chốt; cập nhật `.agents/rules/frontend.md` ở Giai đoạn 4.
