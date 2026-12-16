# Database Configuration — Google Sheets

> **Database Engine:** Google Sheets (`CONFIRMED`)  
> **Spreadsheet Title:** `PROJECTMAN_BRIMPACS` (`CONFIRMED`)  
> **Spreadsheet ID:** `1nVv77yUQWULjEd_5J1QF7W7u6HpK7on8SQPWU4_f2FE` (`CONFIRMED`)  
> **URL:** `https://docs.google.com/spreadsheets/d/1nVv77yUQWULjEd_5J1QF7W7u6HpK7on8SQPWU4_f2FE/edit`

---

## 1. Existing Sheets (`CONFIRMED` via `gsheets readonly` on 2026-12-13)

All 7 existing sheets currently contain **only row 1 headers** (0 data rows).

| Sheet Name | GID | Grid Size | Current Headers (`CONFIRMED`) |
|---|---|---|---|
| `MAIN_JOURNAL_CASH_OUT` | `1949945725` | `12x1000` | `TIMESTAMP`, `DATE`, `PROJECT_NAME`, `NAMA_ITEM`, `VENDOR`, `BANK_SENDER`, `BANK_TARGET`, `AMOUNT`, `INVOICE_FILES`, `PAYMENT_REC`, `TRANSACTION_TYPE`, `NOTE` |
| `MAIN_JOURNAL_CASH_IN` | `0` | `12x1000` | `TIMESTAMP`, `DATE`, `PROJECT_NAME`, `NAMA_ITEM`, `VENDOR`, `BANK_SENDER`, `BANK_TARGET`, `AMOUNT`, `INVOICE_FILES`, `PAYMENT_REC`, `TRANSACTION_TYPE`, `NOTE` |
| `PROJECT_LIST` | `610276867` | `12x1000` | `TIMESTAMP`, `DATE`, `PROJECT_NAME`, `ITEMLIST`, `CUSTOMER`, `DATE_START`, `DATE_END`, `INVOICE`, `PROJECT_STATUS`, `PAYMENT_TERM`, `PROJECT_PRICE`, `NOTE` |
| `PROJECTSTEP_TRACKER` | `2021962612` | `26x1000` | `TIMESTAMP`, `DATE`, `PROJECT_NAME`, `ITEMLIST`, `STEP_LIST`, `STEP_START`, `STEP_END`, `LAT_LONG`, `STEPSTATUS` *(cols J–Z empty)* |
| `INHOUSE_BANK_ACC` | `1922908332` | `6x1000` | `No`, `BankType`, `Bank_Account`, `Status`, `IMAGES`, `AccNumber` |
| `VENDOR_BANK_ACC` | `1225858807` | `6x1000` | `No`, `BankType`, `Bank_Account`, `Status`, `IMAGES`, `AccNumber` |
| `CUSTOMER_BANK_ACC` | `1631667605` | `6x1000` | `No`, `BankType`, `Bank_Account`, `Status`, `IMAGES`, `AccNumber` |

---

## 2. Proposed Target Sheets (`PROPOSED` — Requires Phase 2 Approval)

To satisfy the Master Specification (unique IDs, dynamic workflows, FieldSnap, BudgetTrack, Master Data, Drive Registry, Audit Logs):

- **Normalized / Upgraded Existing Sheets:**
  - `PROJECT_LIST` → add `PROJECT_ID`, `PROJECT_CODE`, `CLIENT_ID`, `PROJECT_TYPE`, `PROJECT_PRIORITY`, `ESTIMATED_COST`, `ACTUAL_COST`, `PROJECT_MANAGER`, `DEPARTMENT_ID`, `DRIVE_ROOT_ID`, `DRIVE_ROOT_URL`, `DRIVE_STATUS`, `DRIVE_CREATED_AT`, `DRIVE_ERROR`, `CREATED_AT`, `UPDATED_AT`.
  - `PROJECTSTEP_TRACKER` → evolve/pair with `WORKSTEPS`, `TASKS`, and `FIELD_ACTIVITIES` using `WORKSTEP_ID`, `TASK_ID`, `PROJECT_ID`, `LATITUDE`, `LONGITUDE`, `GPS_ACCURACY`, `USER_ID`.
  - `MAIN_JOURNAL_CASH_OUT` / `MAIN_JOURNAL_CASH_IN` (or unified `TRANSACTIONS`) → add `TRANSACTION_ID`, `PROJECT_ID`, `WORKSTEP_ID`, `TASK_ID`, `VENDOR_ID`, `CLIENT_ID`, `USER_ID`, `PAYMENT_METHOD`, `PAYMENT_STATUS`, `APPROVAL_STATUS`, `APPROVED_BY`, `PARENT_TRANSACTION_ID` (for adjustments/reversals).
  - `INHOUSE_BANK_ACC`, `VENDOR_BANK_ACC`, `CUSTOMER_BANK_ACC` → add `ACCOUNT_ID` and foreign key (`VENDOR_ID` / `CLIENT_ID`).
- **New Required Sheets (`PROPOSED`):**
  - `VARIABLES`
  - `USERS`, `ROLES`, `PERMISSIONS`
  - `CLIENTS`, `VENDORS`, `DEPARTMENTS`, `MACHINES`, `MATERIALS`, `WORKFLOW_TEMPLATES`
  - `WORKSTEPS`, `TASKS`, `TASK_EVIDENCE`
  - `FIELD_ACTIVITIES`
  - `PURCHASE_REQUESTS`, `PURCHASE_ORDERS`, `PURCHASE_ITEMS`
  - `FOLDER_REGISTRY`, `FILE_REGISTRY`
  - `AUDIT_LOGS`

---

## 3. Database Governance Rules (`CONFIRMED`)

1. Never use spreadsheet row numbers as permanent entity IDs.
2. All dates/timestamps must use ISO-8601 format (`YYYY-MM-DDTHH:mm:ss.sssZ` or `YYYY-MM-DD`).
3. Use `LockService` in Apps Script for all write/ID-generation operations.
4. Use batch `getValues()` / `setValues()` calls; avoid cell-by-cell loops.
5. Never delete approved financial rows; create adjustment/reversal entries instead.
6. Every schema modification must be approved and logged in `docs/04-RELEASE/MigrationLog.md`.
