---
status: accepted
date: 2026-12-19
deciders: Nhóm RENDVYN (Owner duyệt)
supersedes:
---

# ADR-0012: Chọn Three.js + React Three Fiber (R3F) + `@react-three/drei` cho tính năng 3D Frontend

## Bối cảnh

RENDVYN là nền tảng thương mại nội thất Spatial Commerce cần dựng phòng 3D (`Manual Room Builder`), tải và hiển thị mô hình sản phẩm `.glb`/`.gltf`, hỗ trợ người dùng kéo/xoay/đặt đồ `OWNED` và `TO_BUY` trên mặt sàn, đo kích thước khối bao (`Box3` khớp `BR-CATALOG-07`) và kiểm tra va chạm với tường/đồ `OWNED` (`BR-SPATIAL-01`). Theo [STACK.md](../../../STACK.md), mục thư viện 3D cho `FE_RendVyn/` (Next.js App Router) hiện đang để **Chưa chốt** và cần chốt trước khi triển khai `T-34`–`T-40` trong khung thời gian 1 tháng với nhóm 3 thành viên Fullstack.

## Các phương án

1. **`Three.js` + `@react-three/fiber` (R3F) + `@react-three/drei`**
   - Ưu: Khai báo scene 3D theo component React tự nhiên, đồng bộ state với React UI thuận tiện; `@react-three/drei` cung cấp sẵn `OrbitControls`, `TransformControls`, `useGLTF`, `Environment`, hỗ trợ tốt `Box3` để đo kích thước khớp `BR-CATALOG-07` và kiểm tra va chạm cơ bản; cộng đồng và ví dụ tích hợp Next.js rất lớn; tốc độ làm quen nhanh cho nhóm 3 người.
   - Nhược: Cần khớp đúng phiên bản R3F với phiên bản `react` sẽ cài trong `FE_RendVyn/` (`T-04`, ví dụ React 19 dùng R3F v9); bắt buộc bọc `'use client'` và tải lười qua `next/dynamic(..., { ssr: false })` trong Next.js App Router; cần xử lý `dispose` và giới hạn DPR/shadow để mượt trên mobile `375px`.
2. **`Three.js` thuần (`canvas` + `useRef` / `useEffect`)**
   - Ưu: Không phụ thuộc vòng đời React Reconciler, chủ động kiểm soát hoàn toàn render loop và cleanup WebGL context, tránh rủi ro lệch peer dependency với React.
   - Nhược: Phải tự viết nhiều boilerplate cho raycast, gizmo kéo/xoay, quản lý vòng đời loader `.glb`/`.gltf` và đồng bộ state hai chiều với React UI, làm chậm tiến độ Phase 2 (`T-34`–`T-40`).
3. **`Babylon.js`**
   - Ưu: Engine 3D đầy đủ sẵn có (inspector, collision/physics tích hợp), API ổn định cho bài toán 3D nặng.
   - Nhược: Kích thước bundle nặng hơn, cộng đồng ví dụ kết hợp Next.js App Router ít hơn Three.js, tốn thời gian học hơn cho nhu cầu dựng phòng nội thất MVP/P1.

## Quyết định

Đề xuất chọn **`Three.js` + `@react-three/fiber` (R3F) + `@react-three/drei`** (kèm `@types/three` cho TypeScript) để phát triển các màn hình 3D trong `FE_RendVyn/` (`room-studio`, xem trước `.glb`/`.gltf` sản phẩm).

- Đảm bảo **code-splitting**: tách riêng component 3D, gắn `'use client'` và nạp bằng `next/dynamic(..., { ssr: false })` để không làm nặng bundle các trang thương mại điện tử thông thường và tránh lỗi SSR.
- Kiểm tra tương thích phiên bản: chọn bản `@react-three/fiber` và `@react-three/drei` khớp chính xác phiên bản `react` của `FE_RendVyn/` khi khởi tạo ở `T-04` / `T-34`.
- Hiệu năng mobile `375px`: giới hạn `dpr={[1, 2]}`, dùng mô hình `.glb` nén tối ưu và kiểm thử thực tế không tràn layout, không giật lag khung hình.

## Hệ quả

- **Được:** Tăng tốc đáng kể tiến độ phát triển Manual Room Builder (`T-34`–`T-40`), tái sử dụng tốt component 3D, dễ đọc code và bảo trì trong nhóm React/Next.js, hỗ trợ chuẩn `.glb`/`.gltf` và `Box3` (`BR-CATALOG-07`).
- **Mất hoặc rủi ro:** Ràng buộc tương thích phiên bản giữa `react`, `@react-three/fiber` và `@react-three/drei`; cần chủ động cấu hình fallback UI khi thiết bị không hỗ trợ WebGL hoặc mất context (`webglcontextlost`).
- **Việc phải làm theo:**
  - Chờ nhóm duyệt và người có thẩm quyền chuyển `status: proposed` → `status: accepted`.
  - Cập nhật [STACK.md](../../../STACK.md): ghi thư viện 3D vào dòng `Frontend`, bổ sung `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three` vào mục **Thư viện được phép**, gỡ mục Chưa chốt #2.
  - Cập nhật [system-architecture.md](../../architecture/system-architecture.md) nếu còn nhắc mục Chưa chốt về thư viện 3D FE.
  - Chỉ cài package vào `FE_RendVyn/` ở task code tương ứng (`T-34`), không cài trong task `[DOCS]` này.

## Điều kiện kiểm chứng (Spike/PoC trước khi mở rộng `T-34`–`T-40`)

Thực hiện kiểm chứng nhanh ở đầu `T-34` trước khi triển khai hàng loạt màn hình 3D:

- [ ] Xác nhận phiên bản `@react-three/fiber` và `@react-three/drei` khớp peer dependency với `react` đã cài trong `FE_RendVyn/` (`T-04`).
- [ ] Component 3D bọc `'use client'` + `next/dynamic(..., { ssr: false })` chạy qua `pnpm run build` mà không gặp lỗi SSR hay `window is not defined`.
- [ ] Tải thành công 1 file `.glb`/`.gltf` mẫu, xoay/kéo được trên mặt sàn và tính đúng `Box3` khớp kích thước thực (`BR-CATALOG-07`).
- [ ] Kiểm tra hiển thị và độ mượt trên mobile `375px` (`dpr={[1, 2]}`), có fallback UI khi mất ngữ cảnh WebGL (`webglcontextlost`).
- [ ] Nếu spike phát sinh lỗi nghiêm trọng hoặc xung đột phiên bản không khắc phục được, tạo ADR mới thay thế (`supersedes: 0012`).
