# Coding Standards

> **Classification:** `CONFIRMED` engineering rules for BRIMPACS.

---

## 1. Frontend (Next.js + TypeScript)

- TypeScript `strict: true` — avoid `any` unless explicitly justified.
- Functional React components with clear separation between UI and API/business logic.
- **No Vite**; Next.js App Router manages all builds and routing.
- **No hardcoded dropdowns**; fetch options from `VariableService` / `MasterDataService`.
- Validate all forms with **React Hook Form + Zod**.
- Use **TanStack Query** for server state, **Zustand** for client-only global state, **TanStack Table** for tables, **Recharts** for charts, **Leaflet** for GPS maps.
- Every async UI operation must handle: Loading, Success, Error, Retry, Empty, and Permission-Denied states.

## 2. Backend (Google Apps Script V8 ES6+)

- Modular service files managed via `clasp` (do not dump all logic into `Code.gs`).
- Centralized spreadsheet/sheet access helper; use batch `getValues()` / `setValues()`.
- Use `LockService` on all mutations and ID generation.
- Use `CacheService` for read-heavy master data & `VARIABLES`.
- Validate every payload server-side; enforce RBAC before executing business logic.
- Record all critical mutations in `AUDIT_LOGS` via `AuditService`.
- Never return raw stack traces to callers.
