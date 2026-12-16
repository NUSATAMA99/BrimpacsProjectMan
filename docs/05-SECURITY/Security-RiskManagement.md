# Security & Risk Management

> **Status:** `PHASE 0` — Security architecture baseline (`PROPOSED` controls; must be implemented before Phase 3/4).

---

## 1. Core Security Principles (`CONFIRMED` Requirement)

1. Server-side authentication verification (Google Identity token verified on Next.js BFF, never trust browser-supplied email/USER_ID).
2. Server-to-server secret/token between Next.js BFF and Google Apps Script Web App; never expose GAS admin URLs or secrets to browser JS.
3. RBAC enforced inside Google Apps Script business logic on every protected action.
4. Strict input validation (Zod on Next.js + server validation in GAS).
5. File upload allowlist (MIME type + file size limits) routed strictly via `PROJECT_ID` + `FOLDER_TYPE`.
6. Financial immutability: approved transactions cannot be silently edited or deleted; use adjustment/reversal records.
7. Structured audit logging (`AUDIT_LOGS`) for all sensitive mutations without storing raw secrets.

---

## 2. Identified Risks & Mitigations (`PROPOSED`)

| Risk ID | Area | Risk Description | Planned Mitigation |
|---|---|---|---|
| `RISK-001` | Auth / BFF | Unauthenticated public GAS Web App URL could be called directly if discovered. | Require signed server-to-server shared secret / HMAC + timestamp verification in GAS `doPost`/`doGet` stored in `PropertiesService` & Vercel env. |
| `RISK-002` | Financial Data | `AccNumber`, `INVOICE_FILES`, `PAYMENT_REC` exposure to unauthorized roles. | Restrict financial & bank account endpoints to `SUPER_ADMIN`, `ADMIN`, `FINANCE`; store files in private Drive folders, never public links. |
| `RISK-003` | Concurrency | Simultaneous writes to Google Sheets causing race conditions or duplicate IDs. | Wrap all GAS write operations in `LockService.getScriptLock()` with retry/timeout handling. |
| `RISK-004` | GPS / Privacy | FieldSnap location capture (`LATITUDE`, `LONGITUDE`) misuse or spoofing. | Capture only on explicit user action (`checkIn`, `checkOut`, `submitEvidence`, `completeFieldTask`); log `GPS_ACCURACY`, `CAPTURED_AT`, `USER_ID`. |
| `RISK-005` | GAS Quotas | Apps Script 6-minute execution limit & Sheets API rate limits on large datasets. | Use batch `getValues()`/`setValues()`, `CacheService`, server-side pagination, and asynchronous polling for Drive provisioning. |
