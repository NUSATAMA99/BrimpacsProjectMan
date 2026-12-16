# Database & System Migration Log

Tracks all approved schema changes to `PROJECTMAN_BRIMPACS` (`1nVv77yUQWULjEd_5J1QF7W7u6HpK7on8SQPWU4_f2FE`) and Google Drive structure.

| Migration ID | Date | Target | Description | Status | Approved By |
|---|---|---|---|---|---|
| `MIG-000` | 2026-12-13 | `PROJECTMAN_BRIMPACS` | Read-only Phase 0 inspection of 7 existing sheets. No changes applied. | `CONFIRMED` | — |
| `MIG-001` | 2026-12-13 | `PROJECTMAN_BRIMPACS` | Added `USERS`, `ROLES`, `PERMISSIONS`, `VARIABLES`, `AUDIT_LOGS` sheets and seeded initial `SUPER_ADMIN` (`nusatama4dev@gmail.com`), 9 roles, initial permissions, and `USER_STATUS` variables. | `CONFIRMED` | User |
| `MIG-002` | 2026-12-13 | `PROJECTMAN_BRIMPACS` | Added `OTP_TOKENS` sheet (`OTP_ID`, `EMAIL`, `OTP_HASH`, `EXPIRES_AT`, `ATTEMPTS`, `USED`, `CREATED_AT`) for Gmail OTP Auth. | `CONFIRMED` | User |
| `MIG-003` | 2026-12-16 | `PROJECTMAN_BRIMPACS` | Normalized `PROJECT_LIST` headers, added `CLIENTS`, `FOLDER_REGISTRY`, `FILE_REGISTRY`, and seeded `PROJECT_STATUS`, `PROJECT_PRIORITY`, `PROJECT_TYPE` in `VARIABLES`. | `CONFIRMED` | User |
| `MIG-004` | 2026-12-16 | `PROJECTMAN_BRIMPACS` | Added `WORKFLOW_TEMPLATES`, `WORKSTEPS`, `TASKS`, `TASK_ACTIVITIES`, seeded 2 workflow templates and `STEP_STATUS`, `STEP_CATEGORY`, `TASK_STATUS` in `VARIABLES`. | `CONFIRMED` | User |
| `MIG-005` | 2026-12-16 | `PROJECTMAN_BRIMPACS` | Added `FIELD_ACTIVITIES` sheet and seeded `FIELD_TASK_STATUS`, `FIELD_ACTIVITY_TYPE` in `VARIABLES`. | `CONFIRMED` | User |
| `MIG-006` | 2026-12-16 | `PROJECTMAN_BRIMPACS` | Added `VENDORS`, `PURCHASE_REQUESTS`, `TRANSACTIONS` sheets and seeded `TRANSACTION_TYPE`, `PAYMENT_METHOD`, `PAYMENT_STATUS`, `APPROVAL_STATUS` in `VARIABLES`. | `CONFIRMED` | User |
