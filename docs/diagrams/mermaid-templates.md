# Mẫu sơ đồ Mermaid

Mẫu cú pháp để vẽ sơ đồ trong tài liệu kiến trúc và CSDL. Chỉ chép **cú pháp**, thay tên bằng thực thể thật của dự án. Tên trong ngoặc nhọn `<...>` là chỗ cần thay.

GitHub, Antigravity và Claude Code đều hiển thị được khối `mermaid`. Nhãn có dấu cách, dấu phẩy hoặc ký tự đặc biệt thì bọc trong ngoặc kép.

## 1. Tổng quan hệ thống

Dùng cho `system-architecture.md` mục tổng quan: ai dùng, hệ thống gồm phần nào, gọi dịch vụ ngoài nào.

```mermaid
flowchart LR
    U["<Vai trò người dùng>"] -->|HTTPS| FE["FE_<Tên>"]
    FE -->|"REST /api"| BE["BE_<Tên>"]
    BE --> DB[("<CSDL>")]
    BE --> EXT["<Dịch vụ ngoài>"]
```

## 2. Phân tầng backend

```mermaid
flowchart TB
    R[route] --> V[validator]
    V --> C[controller]
    C --> S[service]
    S --> RP[repository]
    RP --> DB[(CSDL)]
```

## 3. Luồng nghiệp vụ

Dùng cho luồng chính trong `system-architecture.md`. Ghi mã quy tắc `BR-...` ở chỗ kiểm tra.

```mermaid
sequenceDiagram
    autonumber
    actor U as <Vai trò>
    participant FE
    participant BE
    participant DB

    U->>FE: <Hành động>
    FE->>BE: POST /api/<module>
    BE->>BE: Kiểm tra quyền và BR-<NHÓM>-<n>
    alt Hợp lệ
        BE->>DB: Ghi dữ liệu trong transaction
        BE-->>FE: 201 { success, message, data }
    else Vi phạm quy tắc
        BE-->>FE: 409 { success: false, message }
    end
    FE-->>U: Hiển thị message
```

## 4. Máy trạng thái

Dùng cho `docs/business/enum.md`. Tên trạng thái phải trùng giá trị enum.

```mermaid
stateDiagram-v2
    [*] --> <TRANG_THAI_DAU>
    <TRANG_THAI_DAU> --> <TRANG_THAI_KE>: <Ai làm gì>
    <TRANG_THAI_KE> --> <TRANG_THAI_CUOI>: <Ai làm gì>
    <TRANG_THAI_CUOI> --> [*]
```

## 5. Quan hệ CSDL

Dùng cho `docs/database/database-design.md`. Chỉ cần khóa chính, khóa ngoại và trường quan trọng.

```mermaid
erDiagram
    USER ||--o{ ORDER : "tạo"
    ORDER ||--|{ ORDER_ITEM : "gồm"

    USER {
        uuid id PK
        string email UK
    }
    ORDER {
        uuid id PK
        uuid userId FK
        string status
    }
    ORDER_ITEM {
        uuid id PK
        uuid orderId FK
    }
```

Ký hiệu quan hệ: `||--||` một một, `||--o{` một nhiều có thể rỗng, `||--|{` một nhiều ít nhất một, `}o--o{` nhiều nhiều.
