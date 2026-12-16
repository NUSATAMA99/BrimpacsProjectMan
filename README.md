# BRIMPACS Project Manager & Budget Tracker

> **Status:** `PHASE 0 — REPOSITORY AUDIT & GOVERNANCE BASELINE`  
> **Version:** `0.1.0-docs` (`PROPOSED` baseline; no application code implemented yet)

---

## Overview

**BRIMPACS Project Manager & Budget Tracker** is a full-stack business management platform for printing operations, project workflows, field runner tracking (FieldSnap), purchasing, vendor management, project budgeting (BudgetTrack), and Google Drive document provisioning.

## Confirmed Technology Stack (`CONFIRMED`)

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zustand, React Hook Form, Zod, TanStack Table, Recharts, Leaflet (Vite is **NOT** used).
- **Backend:** Google Apps Script (V8, ES6+), Apps Script Web App, `clasp` CLI, `SpreadsheetApp`, `DriveApp`, `LockService`, `CacheService`, `PropertiesService`.
- **Database:** Google Sheets (`PROJECTMAN_BRIMPACS`, Spreadsheet ID: `1nVv77yUQWULjEd_5J1QF7W7u6HpK7on8SQPWU4_f2FE`).
- **Storage:** Google Drive.
- **Hosting & VCS:** Vercel (Frontend), Google Apps Script (Backend), GitHub (Repository).

## Documentation Map

```
AI-AGENTS.md
README.md
docs/
├── 01-GOVERNANCE/
│   ├── Blueprint.md
│   ├── CHANGELOG.md
│   ├── ChatAndPromptLog.md
│   └── TroubleAndBugTracker.md
├── 02-DATABASE/
│   ├── DatabaseConfig.md
│   ├── DataDictionary.md
│   └── VariablesRegistry.md
├── 03-ENGINEERING/
│   ├── FunctionList.md
│   ├── API-Contract.md
│   └── CodingStandards.md
├── 04-RELEASE/
│   ├── VERSIONING.md
│   ├── ReleaseNotes.md
│   └── MigrationLog.md
└── 05-SECURITY/
    ├── Security-RiskManagement.md
    ├── AccessControl.md
    └── Backup-Recovery.md
```

## Current Phase

- **Phase 0 (Repository Audit & Documentation Baseline):** Active.
- **Next Gate:** User review and approval of Phase 0 Audit Report & Schema Migration Proposal before Phase 1 (Foundation) and Phase 2 (Database Normalization).
