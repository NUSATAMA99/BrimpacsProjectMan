/**
 * Vendor Management Service (Module 06).
 * Links all vendor transactions via VENDOR_ID.
 */
const VendorService = {
  getVendors() {
    const { rows } = SheetRepo.readTable(CONFIG.SHEETS.VENDORS);
    return rows.map((r) => {
      const clean = Object.assign({}, r);
      delete clean._rowNumber;
      return clean;
    });
  },

  createVendor(payload, actorUserId, requestId) {
    const vendorName = String(payload.vendorName || '').trim();
    if (!vendorName) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'Vendor name is required' };
    }

    return SheetRepo.withScriptLock(() => {
      const table = SheetRepo.readTable(CONFIG.SHEETS.VENDORS);
      const now = new Date().toISOString();
      const record = {
        VENDOR_ID: SheetRepo.generateId('VND'),
        VENDOR_NAME: vendorName,
        VENDOR_CATEGORY: String(payload.vendorCategory || 'SUPPLIER').trim(),
        CONTACT_NAME: String(payload.contactName || '').trim(),
        PHONE: String(payload.phone || '').trim(),
        EMAIL: String(payload.email || '').trim().toLowerCase(),
        ADDRESS: String(payload.address || '').trim(),
        STATUS: 'ACTIVE',
        CREATED_AT: now,
        UPDATED_AT: now,
      };
      SheetRepo.appendRecord(CONFIG.SHEETS.VENDORS, table.headers, record);
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'CREATE_VENDOR',
        entityType: 'VENDOR',
        entityId: record.VENDOR_ID,
        newValue: record,
        requestId: requestId,
        result: 'SUCCESS',
      });
      return { ok: true, data: record };
    });
  },
};
