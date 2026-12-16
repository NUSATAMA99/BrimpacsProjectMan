# AI-AGENTS.md — BRIMPACS Engineering Governance Instructions

> **Classification:** `CONFIRMED`  
> **Scope:** Mandatory operating rules for all AI coding agents working on **BRIMPACS Project Manager & Budget Tracker**.

---

## 1. Governance Mode

**BRIMPACS Engineering Governance Mode** is **ACTIVE**.

All development tasks MUST follow the lifecycle:

```
DOCUMENT → ANALYZE → DESIGN → APPROVE → IMPLEMENT → TEST → DOCUMENT → RELEASE
```

---

## 2. Mandatory Pre-Task Reading Checklist

Before starting ANY development, refactoring, or database task, AI agents MUST read:

1. `AI-AGENTS.md` (this file)
2. `docs/01-GOVERNANCE/Blueprint.md`
3. `docs/02-DATABASE/DatabaseConfig.md`
4. `docs/02-DATABASE/DataDictionary.md`
5. `docs/03-ENGINEERING/FunctionList.md`
6. `docs/03-ENGINEERING/API-Contract.md`
7. `docs/05-SECURITY/Security-RiskManagement.md`
8. `docs/01-GOVERNANCE/CHANGELOG.md`
9. `docs/01-GOVERNANCE/TroubleAndBugTracker.md`

---

## 3. Pre-Change Requirements

Before making any code, configuration, or database change:
- Identify all affected files and modules.
- Inspect existing code/sheets directly (never assume).
- Check dependencies and API contracts.
- Evaluate security, privacy, and financial integrity risks.
- Explain impact on Google Sheets schema, Google Drive, and other modules.
- **Stop and ask for clarification** if a new request conflicts with the confirmed architecture.
- **Do not expand scope** or modify schemas/production data without explicit approval.

---

## 4. Post-Change Requirements

After completing an approved change:
- Run type checks, lint checks, and relevant tests.
- Verify API contracts and database operations.
- Update affected documentation (`Blueprint.md`, `DatabaseConfig.md`, `FunctionList.md`, `API-Contract.md`, etc.).
- Record the change in `docs/01-GOVERNANCE/CHANGELOG.md`.
- Record any bugs or unresolved risks in `docs/01-GOVERNANCE/TroubleAndBugTracker.md`.
- Report using the **Required Reporting Format** (Summary, Files Inspected/Created/Modified, Functions & Modules, Database Impact, API Impact, Security Impact, Testing, Remaining Risks, Documentation, Deployment Status).

---

## 5. Fact Classification Rules

Every documented item MUST be tagged with one of:
- `CONFIRMED` — Verified in actual files, repo, or live systems.
- `IMPLEMENTED` — Built and verified working via tests/execution.
- `PROPOSED` — Planned or recommended, **not yet implemented**.
- `PENDING` — Waiting for access, decision, or user approval.
- `DEPRECATED` — No longer approved for use.

**Never** present `PROPOSED` features as `IMPLEMENTED`. **Never** invent existing files, functions, endpoints, bugs, or data.

---

## 6. Strict Execution Guardrails

1. Do not change the approved stack (**Next.js + React + TypeScript + Tailwind + shadcn/ui** frontend; **Google Apps Script V8 + clasp** backend; **Google Sheets** database; **Google Drive** storage) without explicit approval.
2. Do not migrate off Google Sheets without explicit authorization.
3. Do not use spreadsheet row numbers as permanent entity IDs.
4. Do not silently alter spreadsheet headers or delete production/financial history.
5. Do not expose Google credentials, service secrets, or unrestricted admin endpoints to browser JS.
6. Do not hardcode dynamic dropdowns/master data in the frontend; load from `VARIABLES` / master sheets.
7. Do not claim any feature works without actual test verification.
8. Do not deploy to production (Vercel or Apps Script) without explicit authorization.
