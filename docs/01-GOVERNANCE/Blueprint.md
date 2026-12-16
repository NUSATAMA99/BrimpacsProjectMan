# Blueprint — BRIMPACS Project Manager & Budget Tracker

> **Last Updated:** 2026-12-13  
> **Overall Status:** `PHASE 0 — AUDIT & DESIGN` (No application code implemented yet)

---

## 1. System Architecture (`CONFIRMED` Target / `PROPOSED` Implementation)

```text
NEXT.JS FRONTEND (App Router, React, TypeScript, Tailwind, shadcn/ui)
        |
        | HTTPS / Authenticated Session
        v
NEXT.JS SERVER ROUTES (BFF / API Proxy, Session Validation, Secrets)
        |
        | Server-to-Server Signed/Authenticated Request
        v
GOOGLE APPS SCRIPT WEB APP (V8 ES6+, clasp)
        |
        +------------------------------+
        |                              |
        v                              v
GOOGLE SHEETS                  GOOGLE DRIVE
(PROJECTMAN_BRIMPACS)          (BRIMPACS_WORKSPACE)
```

### Layer Responsibilities (`CONFIRMED`)
- **Next.js Frontend:** UI, navigation, responsive layouts, form validation (Zod + RHF), client state (Zustand), server state caching (TanStack Query), charts (Recharts), GPS/maps (Leaflet).
- **Next.js BFF (Server Routes):** Session validation, server-side secret management, request normalization, rate limiting, forwarding to Apps Script Web App.
- **Google Apps Script Backend:** Auth/RBAC enforcement, input validation, business logic, `SpreadsheetApp` batch operations, `DriveApp` folder provisioning, `LockService` concurrency, `CacheService`, `PropertiesService`, audit logging.
- **Google Sheets:** Operational database (`1nVv77yUQWULjEd_5J1QF7W7u6HpK7on8SQPWU4_f2FE`).
- **Google Drive:** Structured project & document storage.

---

## 2. Application Modules & Implementation Status

| Module | Name | Status | Description |
|---|---|---|---|
| `MODULE 01` | **Dashboard** | `PROPOSED` | Centralized KPI cards, budget utilization, monthly revenue, project progress, deadlines, latest transactions. |
| `MODULE 02` | **Project Management** | `PROPOSED` | Project lifecycle (`PROJECT_ID`), timeline, budget, worksteps, files, closing, archiving, Drive provisioning. |
| `MODULE 03` | **Workstep Tracker** | `PROPOSED` | Dynamic workflow templates (`WORKSTEPS` → `TASKS` → `ACTIVITIES/EVIDENCE`), Kanban, List, Timeline, approvals. |
| `MODULE 04` | **FieldSnap** | `PROPOSED` | Mobile-first runner tracking, explicit-action GPS capture (`LATITUDE`, `LONGITUDE`, `GPS_ACCURACY`), camera/receipt evidence. |
| `MODULE 05` | **BudgetTrack** | `PROPOSED` | Project budgets, PR/PO, expenses, vendor payments, cash advances/settlements, immutable financial ledger + adjustments. |
| `MODULE 06` | **Vendor Management** | `PROPOSED` | Vendor master (`VENDOR_ID`), contacts, bank accounts, purchase/payment history, performance. |
| `MODULE 07` | **Master Data & Resources** | `PROPOSED` | Clients, Vendors, Users, Departments, Machines, Materials, Accounts, Categories, Workflow Templates. |
| `MODULE 08` | **Application Settings** | `PROPOSED` | User/Role/Permission management, Variables registry, Approval & Drive config, Audit Logs. |

---

## 3. Google Drive Workspace Structure (`PROPOSED`)

```text
BRIMPACS_WORKSPACE/
├── 00_SYSTEM_ASSETS/
├── 01_PROJECTS/
│   └── <PROJECT_CODE>_<PROJECT_SLUG>/
│       ├── 01_DESIGN/
│       ├── 02_PURCHASING/
│       ├── 03_PRINTING/
│       ├── 04_FINISHING/
│       ├── 05_QC/
│       ├── 06_DELIVERY/
│       ├── 07_FINANCIAL/
│       └── 08_CLOSING/
├── 02_SHARED_RESOURCES/
└── 99_ARCHIVED_PROJECTS/
```

Provisioning states: `PENDING` → `CREATING_ROOT` → `CREATING_SUBFOLDERS` → `SYNCING_REGISTRY` → `COMPLETED` / `FAILED`. Must be idempotent using a Folder Registry in Sheets.

---

## 4. Phased Implementation Roadmap (`PROPOSED`)

- **Phase 0:** Repository & Spreadsheet Audit *(Current)*
- **Phase 1:** Foundation & Governance (Next.js + GAS `clasp` project scaffolding, API contract, Security design)
- **Phase 2:** Database & Master Data (Schema normalization, `VARIABLES` sheet, `AuditService`, `MasterDataService`)
- **Phase 3:** Authentication & App Shell (Google Identity verification, RBAC, Royal Purple UI shell)
- **Phase 4:** Project Management & Drive Provisioning
- **Phase 5:** Workstep Tracker (Dynamic templates, Kanban, Timeline)
- **Phase 6:** FieldSnap (Mobile-first GPS & evidence capture)
- **Phase 7:** BudgetTrack (PR/PO, Expenses, Payments, Adjustments, Reports)
- **Phase 8:** Reporting, Optimization & E2E Testing

---

## 5. Brand & UI Direction (`CONFIRMED`)

- **Primary:** Royal Purple | **Secondary:** Deep Purple | **Background:** White / Light Neutral | **Accent:** Electric Cyan | **Supporting:** Lavender.
- **UX States:** Every async action must implement Loading, Success, Error, Retry, Empty, and Permission-Denied states without fake indicators.
