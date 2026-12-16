/**
 * BudgetTrack Service (Module 05).
 * Enforces immutable financial ledger: approved transactions cannot be silently
 * overwritten; use createAdjustment() referencing PARENT_TRANSACTION_ID.
 */
const BudgetService = {
  _isFinanceOrAdmin(actorUserId) {
    const users = SheetRepo.readTable(CONFIG.SHEETS.USERS).rows;
    const actor = users.find((u) => String(u.USER_ID) === String(actorUserId));
    return (
      actor &&
      (actor.ROLE_KEY === 'SUPER_ADMIN' ||
        actor.ROLE_KEY === 'ADMIN' ||
        actor.ROLE_KEY === 'FINANCE')
    );
  },

  _recalculateProjectActualCost(projectId) {
    const txRows = SheetRepo.readTable(CONFIG.SHEETS.TRANSACTIONS).rows;
    const projTable = SheetRepo.readTable(CONFIG.SHEETS.PROJECT_LIST);
    const proj = projTable.rows.find((p) => String(p.PROJECT_ID) === String(projectId));
    if (!proj) return;

    const totalActual = txRows
      .filter(
        (t) =>
          String(t.PROJECT_ID) === String(projectId) &&
          String(t.APPROVAL_STATUS) === 'APPROVED'
      )
      .reduce((sum, t) => sum + Number(t.AMOUNT || 0), 0);

    const updated = Object.assign({}, proj, {
      ACTUAL_COST: totalActual,
      UPDATED_AT: new Date().toISOString(),
    });
    delete updated._rowNumber;
    SheetRepo.updateRecordByRow(
      CONFIG.SHEETS.PROJECT_LIST,
      projTable.headers,
      proj._rowNumber,
      updated
    );
  },

  getProjectBudget(projectId) {
    const projects = SheetRepo.readTable(CONFIG.SHEETS.PROJECT_LIST).rows;
    const proj = projectId
      ? projects.find((p) => String(p.PROJECT_ID) === String(projectId))
      : null;

    const txRows = SheetRepo.readTable(CONFIG.SHEETS.TRANSACTIONS).rows
      .filter((t) => !projectId || String(t.PROJECT_ID) === String(projectId))
      .map((t) => {
        const clean = Object.assign({}, t);
        delete clean._rowNumber;
        return clean;
      });

    const prRows = SheetRepo.readTable(CONFIG.SHEETS.PURCHASE_REQUESTS).rows
      .filter((r) => !projectId || String(r.PROJECT_ID) === String(projectId))
      .map((r) => {
        const clean = Object.assign({}, r);
        delete clean._rowNumber;
        return clean;
      });

    const estimatedCost = proj
      ? Number(proj.ESTIMATED_COST || 0)
      : projects.reduce((s, p) => s + Number(p.ESTIMATED_COST || 0), 0);
    const actualCost = txRows
      .filter((t) => String(t.APPROVAL_STATUS) === 'APPROVED')
      .reduce((s, t) => s + Number(t.AMOUNT || 0), 0);

    return {
      ok: true,
      data: {
        projectId: projectId || 'ALL',
        estimatedCost: estimatedCost,
        actualCost: actualCost,
        variance: estimatedCost - actualCost,
        transactions: txRows,
        purchaseRequests: prRows,
      },
    };
  },

  createPurchaseRequest(payload, actorUserId, requestId) {
    const projectId = String(payload.projectId || '').trim();
    const description = String(payload.description || '').trim();
    const estimatedAmount = Number(payload.estimatedAmount || 0);
    if (!projectId || !description || estimatedAmount <= 0) {
      return {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'projectId, description, and positive estimatedAmount are required',
      };
    }

    return SheetRepo.withScriptLock(() => {
      const table = SheetRepo.readTable(CONFIG.SHEETS.PURCHASE_REQUESTS);
      const now = new Date().toISOString();
      const record = {
        PR_ID: SheetRepo.generateId('PRQ'),
        PROJECT_ID: projectId,
        WORKSTEP_ID: String(payload.workstepId || ''),
        TASK_ID: String(payload.taskId || ''),
        VENDOR_ID: String(payload.vendorId || ''),
        REQUESTED_BY: actorUserId,
        DESCRIPTION: description,
        ESTIMATED_AMOUNT: estimatedAmount,
        APPROVAL_STATUS: 'PENDING',
        APPROVED_BY: '',
        APPROVED_AT: '',
        NOTES: String(payload.notes || '').trim(),
        CREATED_AT: now,
        UPDATED_AT: now,
      };
      SheetRepo.appendRecord(CONFIG.SHEETS.PURCHASE_REQUESTS, table.headers, record);
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'CREATE_PURCHASE_REQUEST',
        entityType: 'PURCHASE_REQUEST',
        entityId: record.PR_ID,
        newValue: record,
        requestId: requestId,
        result: 'SUCCESS',
      });
      return { ok: true, data: record };
    });
  },

  approvePurchaseRequest(payload, actorUserId, requestId) {
    const prId = String(payload.prId || '').trim();
    const approvalStatus = String(payload.approvalStatus || '').trim(); // APPROVED | REJECTED
    if (!prId || (approvalStatus !== 'APPROVED' && approvalStatus !== 'REJECTED')) {
      return {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'prId and approvalStatus (APPROVED|REJECTED) are required',
      };
    }

    return SheetRepo.withScriptLock(() => {
      if (!BudgetService._isFinanceOrAdmin(actorUserId)) {
        return {
          ok: false,
          errorCode: 'FORBIDDEN',
          message: 'Only FINANCE, ADMIN, or SUPER_ADMIN can approve purchase requests',
        };
      }

      const table = SheetRepo.readTable(CONFIG.SHEETS.PURCHASE_REQUESTS);
      const existing = table.rows.find((r) => String(r.PR_ID) === prId);
      if (!existing) {
        return { ok: false, errorCode: 'NOT_FOUND', message: 'Purchase request not found' };
      }

      const now = new Date().toISOString();
      const updated = Object.assign({}, existing, {
        APPROVAL_STATUS: approvalStatus,
        APPROVED_BY: actorUserId,
        APPROVED_AT: now,
        UPDATED_AT: now,
      });
      delete updated._rowNumber;

      SheetRepo.updateRecordByRow(
        CONFIG.SHEETS.PURCHASE_REQUESTS,
        table.headers,
        existing._rowNumber,
        updated
      );
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'APPROVE_PURCHASE_REQUEST',
        entityType: 'PURCHASE_REQUEST',
        entityId: prId,
        oldValue: existing,
        newValue: updated,
        requestId: requestId,
        result: 'SUCCESS',
      });
      return { ok: true, data: updated };
    });
  },

  createTransaction(payload, actorUserId, requestId) {
    const projectId = String(payload.projectId || '').trim();
    const transactionType = String(payload.transactionType || 'EXPENSE').trim();
    const description = String(payload.description || '').trim();
    const amount = Number(payload.amount || 0);

    if (!projectId || !description || amount === 0) {
      return {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'projectId, description, and non-zero amount are required',
      };
    }

    return SheetRepo.withScriptLock(() => {
      const canAutoApprove = BudgetService._isFinanceOrAdmin(actorUserId);
      const table = SheetRepo.readTable(CONFIG.SHEETS.TRANSACTIONS);
      const now = new Date().toISOString();

      const record = {
        TRANSACTION_ID: SheetRepo.generateId('TRX'),
        PROJECT_ID: projectId,
        WORKSTEP_ID: String(payload.workstepId || ''),
        TASK_ID: String(payload.taskId || ''),
        VENDOR_ID: String(payload.vendorId || ''),
        USER_ID: actorUserId,
        TRANSACTION_TYPE: transactionType,
        TRANSACTION_DATE: String(payload.transactionDate || now.slice(0, 10)),
        DESCRIPTION: description,
        AMOUNT: amount,
        PAYMENT_METHOD: String(payload.paymentMethod || 'BANK_TRANSFER'),
        PAYMENT_STATUS: String(payload.paymentStatus || 'PAID'),
        APPROVAL_STATUS: canAutoApprove ? 'APPROVED' : 'PENDING',
        APPROVED_BY: canAutoApprove ? actorUserId : '',
        PARENT_TRANSACTION_ID: String(payload.parentTransactionId || ''),
        ATTACHMENT_ID: String(payload.attachmentId || ''),
        NOTES: String(payload.notes || '').trim(),
        CREATED_AT: now,
      };

      SheetRepo.appendRecord(CONFIG.SHEETS.TRANSACTIONS, table.headers, record);
      if (record.APPROVAL_STATUS === 'APPROVED') {
        BudgetService._recalculateProjectActualCost(projectId);
      }

      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'CREATE_TRANSACTION',
        entityType: 'TRANSACTION',
        entityId: record.TRANSACTION_ID,
        newValue: record,
        requestId: requestId,
        result: 'SUCCESS',
      });

      return { ok: true, data: record };
    });
  },
};
