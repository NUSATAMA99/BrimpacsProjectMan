# CHANGELOG

All notable changes to **BRIMPACS Project Manager & Budget Tracker** are recorded in this file.

---

## [0.9.1-alpha] — 2026-12-16 (`IMPLEMENTED` UI-UPGRADE-01 TailAdmin / shadcn/ui Polish)

### Changed
- Added reusable `shadcn/ui` primitives (`button.tsx`, `card.tsx`, `badge.tsx`, `input.tsx`, `table.tsx`) under `frontend/src/components/ui/`.
- Upgraded `AppShell` to a TailAdmin/CoreUI-inspired grouped sidebar (`Overview`, `Operations`, `Finance`, `Administration`) and sticky topbar with user avatar & role badge.
- Upgraded `/login` (split-screen enterprise auth), `/dashboard` (TailAdmin KPI cards + progress bar + Recharts + Tables), `/projects`, `/vendors`, and `/settings/users`.

### Database Impact
- **None.**

---

## [0.9.0-alpha] — 2026-12-16 (`IMPLEMENTED` Phase 8 Executive Dashboard & Reporting)

### Added
- **Backend (`backend/src/`):** Added `ReportService.js` (`getDashboardMetrics`) deriving all KPIs, status distribution, upcoming deadlines, latest transactions, and recent audit activities from Google Sheets.
- **Frontend (`frontend/src/`):** Installed `recharts`, added `/api/dashboard` BFF route, `/dashboard` page, and `Dashboard` link in `AppShell`.

### Database Impact
- **None** (reads existing `PROJECT_LIST`, `TRANSACTIONS`, `PURCHASE_REQUESTS`, `AUDIT_LOGS`).

### Deployment Status
- Pushed via `clasp push -f`; requires GAS Web App new version deployment.

---

## [0.8.0-alpha] — 2026-12-16 (`IMPLEMENTED` Phase 7 BudgetTrack & Vendor Management)

### Added
- **Database (`MIG-006`):** Created `VENDORS`, `PURCHASE_REQUESTS`, `TRANSACTIONS` sheets and seeded financial variables in `VARIABLES`.
- **Backend (`backend/src/`):** Added `VendorService.js` (`getVendors`, `createVendor`) and `BudgetService.js` (`getProjectBudget`, `createPurchaseRequest`, `approvePurchaseRequest`, `createTransaction`).
- **Frontend (`frontend/src/`):** Added `/vendors`, `/budget`, `AppShell` nav links, and 4 BFF routes (`/api/vendors`, `/api/budget`, `/api/budget/purchase-requests`, `/api/budget/transactions`).

### Database Impact
- Added 3 sheets (`MIG-006`).

### Deployment Status
- Pushed via `clasp push -f`; requires GAS Web App new version deployment.

---

## [0.7.0-alpha] — 2026-12-16 (`IMPLEMENTED` Phase 6 FieldSnap)

### Added
- **Database (`MIG-005`):** Created `FIELD_ACTIVITIES` sheet and seeded `FIELD_TASK_STATUS`, `FIELD_ACTIVITY_TYPE` in `VARIABLES`.
- **Backend (`backend/src/`):** Added `FieldSnapService.js` (`getFieldActivities`, `createFieldTask`, `performFieldAction`) with explicit GPS capture & Drive evidence upload.
- **Frontend (`frontend/src/`):** Added mobile-first `/fieldsnap` page, `AppShell` nav link, and BFF routes (`/api/fieldsnap`, `/api/fieldsnap/[id]/action`).

### Database Impact
- Added `FIELD_ACTIVITIES` (`MIG-005`).

### Deployment Status
- Pushed via `clasp push -f`; requires GAS Web App new version deployment.

---

## [0.6.0-alpha] — 2026-12-16 (`IMPLEMENTED` Phase 5 Workstep Tracker)

### Added
- **Database (`MIG-004`):** Created `WORKFLOW_TEMPLATES`, `WORKSTEPS`, `TASKS`, `TASK_ACTIVITIES`, seeded 2 workflow templates and `STEP_*` / `TASK_STATUS` in `VARIABLES`.
- **Backend (`backend/src/`):** Added `WorkstepService.js` (`getWorkflowTemplates`, `applyWorkflowTemplate`, `getWorksteps`, `createWorkstep`, `updateWorkstep`, `getTasks`, `createTask`, `updateTask`) and wired into `Code.js`.
- **Frontend (`frontend/src/`):** Added `/projects/[id]/workflow` (Kanban, List, Timeline views, template application, task rework/approval) and 6 BFF routes.

### Database Impact
- Added 4 sheets (`MIG-004`).

### Deployment Status
- Pushed via `clasp push -f`; requires GAS Web App new version deployment.

---

## [0.5.0-alpha] — 2026-12-16 (`IMPLEMENTED` Phase 4 App Shell & Project Management)

### Added
- **Database (`MIG-003`):** Normalized `PROJECT_LIST`, created `CLIENTS`, `FOLDER_REGISTRY`, `FILE_REGISTRY`, and seeded `PROJECT_STATUS`, `PROJECT_PRIORITY`, `PROJECT_TYPE` in `VARIABLES`.
- **Backend (`backend/src/`):** Added `ClientService.js`, `DriveService.js` (idempotent folder provisioning + file registry upload), `ProjectService.js`, and wired into `Code.js`.
- **Frontend (`frontend/src/`):** Added `AppShell` sidebar/topbar layout, `/projects` and `/projects/[id]` pages, and BFF routes (`/api/clients`, `/api/projects`, `/api/projects/[id]`, `/api/projects/[id]/provision`, `/api/projects/[id]/files`).

### Database Impact
- Normalized `PROJECT_LIST` (was 0 rows) and added 3 sheets (`MIG-003`).

### Deployment Status
- **Pending GAS re-authorization (`DriveApp`)** after `clasp push` + new deployment version.

---

## [0.4.0-alpha] — 2026-12-13 (`IMPLEMENTED` Gmail OTP Auth — Pending GAS Push & E2E)

### Added
- **Database (`MIG-002`):** Added `OTP_TOKENS` sheet in `PROJECTMAN_BRIMPACS`.
- **Backend (`backend/src/`):** Added `AuthService.js` (`requestOtp`, `verifyOtp`, `getCurrentUser`) using `MailApp.sendEmail()`, SHA-256 OTP hashing, 10-minute expiry, 60s cooldown, max 5 attempts; enforced actor RBAC in `UserService.js`.
- **Frontend (`frontend/src/`):** Added HMAC-SHA256 `httpOnly` session cookie (`src/lib/session.ts`), auth BFF routes (`/api/auth/request-otp`, `/api/auth/verify-otp`, `/api/auth/logout`, `/api/auth/me`), `/login` page, and session/RBAC guards on `/api/users`, `/api/roles`, `/api/variables`.

### Database Impact
- Added `OTP_TOKENS` sheet (`MIG-002`).

### Deployment Status
- **Not deployed** (pending `clasp push` & Vercel/env config).

---

## [0.3.0-alpha] — 2026-12-13 (`IMPLEMENTED` User & Role Module — Pending GAS Push & E2E)

### Added
- **Database (`MIG-001`):** Created `USERS`, `ROLES`, `PERMISSIONS`, `VARIABLES`, and `AUDIT_LOGS` sheets in `PROJECTMAN_BRIMPACS`, seeded `nusatama4dev@gmail.com` as `SUPER_ADMIN` and 9 RBAC roles.
- **Backend (`backend/src/`):** Added `AuditService.js`, `VariableService.js`, `UserService.js`, extended `SheetRepo.js` (`readTable`, `appendRecord`, `updateRecordByRow`, `generateId`) and `Code.js` (`getVariables`, `getUsers`, `createUser`, `updateUser`, `getRoles`).
- **Frontend (`frontend/src/`):** Added BFF routes (`/api/users`, `/api/users/[id]`, `/api/roles`, `/api/variables`), Zod schemas, and UI pages (`/settings/users`, `/settings/roles`).

### Database Impact
- Added 5 new sheets (`MIG-001`); 7 existing sheets untouched.

### Deployment Status
- **Not deployed** (local build & GAS source ready; pending `clasp push` & Vercel/env config).

---

## [0.2.0-alpha] — 2026-12-13 (`IMPLEMENTED` Foundation — Verified)

### Added
- Separated repository into `frontend/` (Next.js App Router + TypeScript + Tailwind + TanStack Query + Zod + Zustand + RHF) and `backend/` (Google Apps Script V8 + `clasp`).
- Added root `.gitignore` protecting `.env*` and `backend/.clasp.json`.
- Added frontend BFF health endpoint (`GET /api/health`), server-only env helper (`src/lib/env.ts`), and GAS client (`src/lib/gas-client.ts`).
- Added backend foundation (`Config.js`, `ResponseUtil.js`, `SecurityUtil.js`, `SheetRepo.js`, `Code.js` with `health` action).

### Database Impact
- **None** (no Google Sheets modified in Phase 1).

### Deployment Status
- **Not deployed** (local foundation only).

---

## [0.1.0-docs] — 2026-12-13 (`CONFIRMED`)

### Added
- Activated **BRIMPACS Engineering Governance Mode** (`AI-AGENTS.md`).
- Completed **Phase 0 Repository & Spreadsheet Audit** of empty local workspace and live Google Sheet `PROJECTMAN_BRIMPACS` (`1nVv77yUQWULjEd_5J1QF7W7u6HpK7on8SQPWU4_f2FE`).
- Created full governance documentation baseline under `README.md` and `docs/01-GOVERNANCE/` through `docs/05-SECURITY/`.

### Database Impact
- **None** (read-only inspection of `PROJECTMAN_BRIMPACS`; no sheets or columns modified).

### Deployment Status
- **Not deployed** (documentation baseline only).
