/**
 * Client master data service backed by CLIENTS sheet.
 */
const ClientService = {
  getClients() {
    const { rows } = SheetRepo.readTable(CONFIG.SHEETS.CLIENTS);
    return rows.map((r) => {
      const copy = Object.assign({}, r);
      delete copy._rowNumber;
      return copy;
    });
  },

  createClient(payload, actorUserId, requestId) {
    const clientName = String(payload.clientName || '').trim();
    if (!clientName) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Client name is required' };
    }

    return SheetRepo.withScriptLock(() => {
      const { headers } = SheetRepo.readTable(CONFIG.SHEETS.CLIENTS);
      const now = new Date().toISOString();
      const record = {
        CLIENT_ID: SheetRepo.generateId('CLI'),
        CLIENT_NAME: clientName,
        CONTACT_NAME: String(payload.contactName || '').trim(),
        PHONE: String(payload.phone || '').trim(),
        EMAIL: String(payload.email || '').trim().toLowerCase(),
        ADDRESS: String(payload.address || '').trim(),
        STATUS: 'ACTIVE',
        CREATED_AT: now,
        UPDATED_AT: now,
      };
      SheetRepo.appendRecord(CONFIG.SHEETS.CLIENTS, headers, record);
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'CREATE_CLIENT',
        entityType: 'CLIENT',
        entityId: record.CLIENT_ID,
        newValue: record,
        requestId: requestId,
        result: 'SUCCESS',
      });
      return { ok: true, data: record };
    });
  },
};
