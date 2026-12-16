# Backup & Recovery Plan

> **Status:** `PROPOSED` — Operational resilience plan for Google Sheets & Google Drive.

---

## 1. Google Sheets Backup
- Google Sheets maintains built-in Version History for `PROJECTMAN_BRIMPACS`.
- **Planned Automation:** Scheduled Apps Script time-driven trigger to export weekly/daily snapshot copies into `BRIMPACS_WORKSPACE/00_SYSTEM_ASSETS/BACKUPS/` (to be configured in Phase 2/8).
- **Pre-Migration Rule:** Always create a manual/automated snapshot copy of `PROJECTMAN_BRIMPACS` before executing any approved schema migration.

## 2. Google Drive Recovery
- Drive Folder & File Registries (`FOLDER_REGISTRY`, `FILE_REGISTRY`) allow idempotent recovery if folder provisioning fails mid-way.
- Archived projects move to `99_ARCHIVED_PROJECTS/` rather than permanent deletion.
