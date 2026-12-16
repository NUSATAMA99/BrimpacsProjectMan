# Trouble & Bug Tracker

Tracks confirmed bugs, architectural gaps, schema conflicts, and unresolved risks.

---

## Active Schema & Architecture Gaps (Identified in Phase 0 Audit)

| ID | Category | Severity | Status | Description |
|---|---|---|---|---|
| `GAP-001` | Database Schema | High | `OPEN` | Existing sheets (`PROJECT_LIST`, `PROJECTSTEP_TRACKER`, `MAIN_JOURNAL_CASH_IN`, `MAIN_JOURNAL_CASH_OUT`) lack unique primary IDs (`PROJECT_ID`, `STEP_ID`, `TRANSACTION_ID`) and rely on `PROJECT_NAME` string matching. |
| `GAP-002` | Database Schema | Medium | `OPEN` | `INHOUSE_BANK_ACC`, `VENDOR_BANK_ACC`, `CUSTOMER_BANK_ACC` use sequential `No` instead of stable `ACCOUNT_ID` / `VENDOR_ID` / `CLIENT_ID` foreign keys. |
| `GAP-003` | Database Schema | Medium | `OPEN` | Missing required core sheets from Master Spec: `VARIABLES`, `USERS`, `ROLES`, `CLIENTS`, `VENDORS`, `WORKSTEPS`, `TASKS`, `FIELD_ACTIVITIES`, `FILE_REGISTRY`, `FOLDER_REGISTRY`, `AUDIT_LOGS`. |
| `GAP-004` | Database Schema | Low | `OPEN` | `PROJECTSTEP_TRACKER` has 26 columns allocated (`26x1000`) but only 9 header cells populated (`A1:I1`). |
| `GAP-005` | Database Schema | Medium | `OPEN` | `MAIN_JOURNAL_CASH_IN` and `MAIN_JOURNAL_CASH_OUT` share identical headers (`VENDOR` column even on Cash In), lacking `CLIENT_ID`, `APPROVAL_STATUS`, `PAYMENT_STATUS`, and adjustment/reversal linkage. |
| `GAP-006` | Repository | Info | `OPEN` | Local workspace is empty: no Next.js project, no `clasp` / Apps Script source, no Git repository initialized yet. |
