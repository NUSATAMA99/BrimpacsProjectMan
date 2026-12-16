/**
 * Structured audit logging to AUDIT_LOGS sheet.
 */
const AuditService = {
  recordAuditEvent(entry) {
    try {
      const { headers } = SheetRepo.readTable(CONFIG.SHEETS.AUDIT_LOGS);
      if (!headers.length) return;
      SheetRepo.appendRecord(CONFIG.SHEETS.AUDIT_LOGS, headers, {
        AUDIT_ID: SheetRepo.generateId('AUD'),
        USER_ID: entry.userId || 'SYSTEM',
        ACTION: entry.action || 'UNKNOWN',
        ENTITY_TYPE: entry.entityType || 'SYSTEM',
        ENTITY_ID: entry.entityId || '',
        OLD_VALUE: entry.oldValue ? JSON.stringify(entry.oldValue) : '',
        NEW_VALUE: entry.newValue ? JSON.stringify(entry.newValue) : '',
        TIMESTAMP: new Date().toISOString(),
        REQUEST_ID: entry.requestId || '',
        RESULT: entry.result || 'SUCCESS',
      });
    } catch (err) {
      console.error('AuditService error:', err);
    }
  },
};
