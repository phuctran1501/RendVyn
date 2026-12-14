## Thay đổi

<!-- 1 đến 3 câu: PR này làm gì và vì sao. -->

Liên quan: Closes #

## Loại

- [ ] `feat` tính năng mới
- [ ] `fix` sửa lỗi
- [ ] `refactor` đổi cấu trúc, không đổi hành vi
- [ ] `docs` tài liệu
- [ ] `test` kiểm thử
- [ ] `chore` hoặc `ci` công cụ, cấu hình

## Vùng ảnh hưởng

- [ ] Frontend
- [ ] Backend
- [ ] Schema CSDL hoặc migration
- [ ] API contract dùng chung FE và BE
- [ ] Cấu hình agent trong `.agents/` hoặc `scripts/agents/`

## Definition of Done

Chi tiết ở [definition-of-done.md](../docs/standards/definition-of-done.md). Có thể chạy `/done-check` để agent rà giúp.

- [ ] Lint và build qua ở mọi thư mục bị sửa
- [ ] Test liên quan đã chạy và qua, hoặc ghi rõ vì sao chưa chạy được
- [ ] Endpoint mới hoặc đổi đã cập nhật `docs/api-spec/api-spec.md`
- [ ] Trạng thái mới đã cập nhật `docs/business/enum.md`
- [ ] Giao diện đã kiểm tra ở 320, 375, 768, 1280px và theo đúng spec trang
- [ ] Không có bí mật, `.env`, `console.log`, code chết
- [ ] Đổi `.agents/` thì đã chạy `node scripts/sync-agents.mjs`
- [ ] Quyết định kỹ thuật lớn đã có ADR

## Kiểm tra đã làm

<!-- Lệnh đã chạy và kết quả. Giao diện thì đính kèm snapshot hoặc ảnh chụp. -->

```text

```

## Cần reviewer chú ý

<!-- Chỗ khó, chỗ chưa chắc, quyết định cần người khác xác nhận. -->
