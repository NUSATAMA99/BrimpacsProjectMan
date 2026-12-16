# Variables Registry (`VARIABLES` Sheet)

> **Status:** `PROPOSED` (Sheet `VARIABLES` does not exist yet in `PROJECTMAN_BRIMPACS`)

---

## 1. Purpose

Centralized dynamic dropdown and configuration registry so frontend components **never** hardcode business options. Inactive variables remain readable to preserve historical records.

## 2. Schema (`PROPOSED`)

| Column | Type | Rules |
|---|---|---|
| `VARIABLE_ID` | String (UUID/Prefix) | Primary Key |
| `CATEGORY` | String | Grouping key (e.g., `PROJECT_STATUS`) |
| `VARIABLE_KEY` | String | Unique within `CATEGORY` |
| `VARIABLE_LABEL` | String | Human-readable display label |
| `VARIABLE_VALUE` | String | Stored/logical value |
| `DESCRIPTION` | String | Optional explanation |
| `SORT_ORDER` | Number | Display order |
| `IS_ACTIVE` | Boolean | `TRUE` / `FALSE` (never delete historical values) |
| `CREATED_AT` | ISO String | Creation timestamp |
| `UPDATED_AT` | ISO String | Last update timestamp |

## 3. Initial Categories (`PROPOSED`)

- `PROJECT_STATUS`
- `PROJECT_PRIORITY`
- `PROJECT_TYPE`
- `STEP_STATUS`
- `STEP_CATEGORY`
- `FIELD_TASK_STATUS`
- `FIELD_ACTIVITY_TYPE`
- `TRANSACTION_TYPE`
- `EXPENSE_CATEGORY`
- `PAYMENT_METHOD`
- `PAYMENT_STATUS`
- `APPROVAL_STATUS`
- `QC_STATUS`
- `DELIVERY_STATUS`
- `USER_ROLE`
- `USER_STATUS`
