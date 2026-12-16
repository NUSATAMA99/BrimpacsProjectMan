# API Contract

> **Status:** `PROPOSED` — Standard envelope & transport contract between Next.js BFF and Google Apps Script Web App. No endpoints are implemented yet.

---

## 1. Standard Response Envelope (`CONFIRMED` Target)

### Success
```json
{
  "success": true,
  "data": {},
  "message": "Operation completed",
  "requestId": "req-uuid"
}
```

### Error
```json
{
  "success": false,
  "data": null,
  "message": "Validation failed",
  "errorCode": "VALIDATION_ERROR",
  "requestId": "req-uuid"
}
```

---

## 2. Standard Error Codes (`PROPOSED`)

- `UNAUTHORIZED` — Missing or invalid session/token.
- `FORBIDDEN` — User lacks required role/permission.
- `VALIDATION_ERROR` — Input failed schema validation.
- `NOT_FOUND` — Requested entity ID does not exist.
- `CONFLICT` — Duplicate key, invalid state transition, or lock contention.
- `DRIVE_PROVISION_ERROR` — Partial or full failure during Google Drive folder/file operation.
- `INTERNAL_ERROR` — Unhandled server error (never expose stack traces to client).

---

## 3. Transport Rules (`CONFIRMED` Target)

1. Browser communicates **only** with Next.js Server Routes (`/api/...`), never directly with privileged Apps Script endpoints.
2. Next.js Server Routes validate the user session, attach server-side authentication/signature + `requestId`, and forward to Apps Script `doPost(e)` / `doGet(e)`.
3. Every mutation must be idempotent where possible (using `requestId` or client idempotency key) and wrapped in `LockService.getScriptLock()` in Apps Script.
