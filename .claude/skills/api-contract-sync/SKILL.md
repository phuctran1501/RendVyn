---
name: api-contract-sync
description: Enforce end-to-end API contract integrity from Backend endpoints and validators down to Frontend DTOs, services, React Query hooks, error mapping, and UI states.
when_to_use: "When adding, modifying, or refactoring APIs, endpoints, DTOs, or data-fetching logic between Backend and Frontend. NOT for UI-only cosmetic changes or pure database migrations without API changes."
allowed-tools: run_command, read_file, edit_file, write_file
effort: medium
version: 1.0.0
---

# api-contract-sync — End-to-End API Contract Synchronization

> Code with zero assumptions: every endpoint change must be synchronized across the entire stack—from Backend validators down to UI loading, empty, and error states.

## Overview

In full-stack architectures, the boundary between Backend and Frontend is the most fragile failure point. A mismatch between a `class-validator` DTO constraint and a frontend `zod` schema, a missing field in a TypeScript type, or unhandled 400/404/409 errors leads to broken user flows and silent runtime bugs.

This skill establishes a strict 6-layer verification protocol whenever an API is created, modified, or consumed:

```
[Backend Controller & Validator] 
      ⬇ (Layer 1: Schema & Validation Rules)
[Frontend TypeScript DTOs / Types] 
      ⬇ (Layer 2: 1-to-1 Field & Nullability Match)
[Frontend API Service Client] 
      ⬇ (Layer 3: Method, Route & Payload)
[React Query Hooks (useQuery / useMutation)] 
      ⬇ (Layer 4: Cache Keys & Invalidation Strategy)
[Error Mapping & Validation Sync] 
      ⬇ (Layer 5: Client Zod Validation matching class-validator)
[UI States: Loading, Empty, Error, Success] (Layer 6: Complete UX State Coverage)
```

---

## When to Use

✅ **Good for:**
- Adding a new API endpoint in Backend and consuming it in Frontend.
- Modifying request parameters, payload bodies, or response DTOs.
- Updating validation rules in `class-validator` DTOs (e.g., min length, required fields, regex).
- Auditing existing endpoints where the UI shows unexpected 400/500 errors or stale data.
- Connecting React Query hooks and managing cache invalidation.

❌ **Not for:**
- Pure CSS / cosmetic layout updates without data-fetching changes.
- Internal backend services or database optimizations that do not change API contracts.
- Static informational pages without API communication.

---

## The 6-Layer Verification Protocol

### Layer 1: Backend Contract & Validation Truth (`BE_RendVyn/`)
Inspect the Backend source of truth (`docs/api-spec/modules/` and controller/DTOs):
1. **Endpoint & Route**: Verify HTTP verb (`@Get`, `@Post`, `@Put`, `@Patch`, `@Delete`) and exact route template (e.g., `/api/users/me/addresses/:id`).
2. **Command / Query & Response Envelope**: Inspect property names, types, and wrappers (`{ success, message, data }`, `{ items, pagination }`).
3. **`class-validator` Rules**:
   - Check every `@IsString()`, `@IsEmail()`, `@IsUUID()`, `@IsEnum()`, `@MinLength()`, `@MaxLength()`, `@Matches()`, `@IsOptional()`, `@ValidateIf()`.
   - **Crucial Rule**: Note whether fields accept `null` or are omitted when optional, and verify exact `errorCode` values in `<module>.constants.ts`.

### Layer 2: Frontend Type & DTO Synchronization (`FE_RendVyn/src/api/types.ts` & `<module>Api.ts`)
Map Backend structures into TypeScript:
1. **Property Names**: Match JSON camelCase 1-to-1. Never guess property names.
2. **Nullability & Optionality**:
   - If Backend returns `string | null`, TypeScript must be `string | null` (optional request fields use `field?: ...`).
3. **Enums & Unions**: Match enum string representations strictly with `docs/business/enum.md` and `FE_RendVyn/src/constants/`.

### Layer 3: API Service Layer (`FE_RendVyn/src/api/<module>Api.ts`)
Implement the `axiosClient` call:
1. Match the exact URL path (relative to `/api` via `axiosClient`), interpolating path variables cleanly.
2. Pass query parameters as an explicit `params` object (e.g., `{ page, limit, search }`).
3. Pass payload matching the Request DTO type.
4. Type unwrapped response cleanly using `ApiResponse<T>`.

### Layer 4: React Query Hooks (`FE_RendVyn/src/hooks/` & `src/constants/query-keys.ts`)
1. **Query Keys**: Reuse centralized keys in `FE_RendVyn/src/constants/query-keys.ts`:
   ```ts
   queryKey: ['users', 'list', { role, status, page }]
   queryKey: ['products', 'detail', slug]
   ```
2. **Cache Invalidation**:
   - In `useMutation.onSuccess`, identify every related query that becomes stale and invalidate it explicitly.
3. **Pagination & Placeholder Data**:
   - Preserve previous page data during pagination transitions (`placeholderData: keepPreviousData`).

### Layer 5: Error Mapping & Validation Synchronization
1. **Sync Client `zod` Validation with Backend `class-validator`**:
   - Match lengths, regex, and conditional required rules exactly in `FE_RendVyn/src/lib/*-schemas.ts`.
   - If Backend requires a field, reflect it clearly in the UI label and validation message.
2. **Error Message Extraction**:
   - Use standard helpers from `FE_RendVyn/src/lib/api-error.ts`: `getErrorMessage()`, `getErrorCode()`, `getErrorStatus()`, and `ERROR_CODE`.
   - Handle `errors: [{ field, message }]` from NestJS `ValidationPipe` when needed.

### Layer 6: Complete UI State Coverage (The 4 Data States)
Never ship a component that only handles the happy path. Verify all 4 states:
1. **Loading State**: Show skeleton loaders (`TableSkeleton`, card skeletons) or disabled action buttons with `isLoading` spinners.
2. **Empty State**: Show dedicated empty graphics or friendly contextual messages when arrays are empty (`data.length === 0`).
3. **Error State**: Render inline error messages, retry buttons, or toast notifications. Avoid blank screens or unhandled exceptions.
4. **Success State**: Close modals, show success toasts, reset form states, and refresh active views immediately.

---

## Verification Checklist

Before marking any API task complete, verify:

| Layer | Check | Status |
|---|---|:---:|
| **1. Backend** | Endpoint route, verb, and `class-validator` rules inspected? | [ ] |
| **2. Type** | TypeScript DTO matches Backend response & request 1-to-1? | [ ] |
| **3. Service** | `axiosClient` service uses correct HTTP verb, route, and payload? | [ ] |
| **4. Query** | React Query key structured properly and mutations invalidate stale caches? | [ ] |
| **5. Validation** | Client `zod` validation matches `class-validator` constraints (no surprise 400s)? | [ ] |
| **6. UI States** | All 4 states (Loading, Empty, Error, Success) visibly handled? | [ ] |
| **7. Quality** | `pnpm run lint` and `pnpm run build` pass in both affected apps? | [ ] |
