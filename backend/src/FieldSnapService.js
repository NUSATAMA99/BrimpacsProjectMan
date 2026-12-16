/**
 * FieldSnap Service (Module 04) — Runner operations, explicit-action GPS capture,
 * and evidence submission.
 */
const FieldSnapService = {
  getFieldActivities(projectId) {
    const { rows } = SheetRepo.readTable(CONFIG.SHEETS.FIELD_ACTIVITIES);
    return rows
      .filter((r) => !projectId || String(r.PROJECT_ID) === String(projectId))
      .map((r) => {
        const clean = Object.assign({}, r);
        delete clean._rowNumber;
        return clean;
      });
  },

  createFieldTask(payload, actorUserId, requestId) {
    const projectId = String(payload.projectId || '').trim();
    const title = String(payload.title || '').trim();
    const activityType = String(payload.activityType || 'VENDOR_VISIT').trim();
    if (!projectId || !title) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'projectId and title are required' };
    }

    return SheetRepo.withScriptLock(() => {
      const table = SheetRepo.readTable(CONFIG.SHEETS.FIELD_ACTIVITIES);
      const now = new Date().toISOString();
      const record = {
        ACTIVITY_ID: SheetRepo.generateId('FLD'),
        PROJECT_ID: projectId,
        TASK_ID: String(payload.taskId || '').trim(),
        RUNNER_USER_ID: String(payload.runnerUserId || actorUserId || '').trim(),
        VENDOR_ID: String(payload.vendorId || '').trim(),
        ACTIVITY_TYPE: activityType,
        FIELD_TASK_STATUS: 'ASSIGNED',
        TITLE: title,
        NOTES: String(payload.notes || '').trim(),
        LATITUDE: '',
        LONGITUDE: '',
        GPS_ACCURACY: '',
        CAPTURED_AT: '',
        CHECKIN_AT: '',
        CHECKOUT_AT: '',
        EVIDENCE_FILE_ID: '',
        CREATED_AT: now,
        UPDATED_AT: now,
      };
      SheetRepo.appendRecord(CONFIG.SHEETS.FIELD_ACTIVITIES, table.headers, record);
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'CREATE_FIELD_TASK',
        entityType: 'FIELD_ACTIVITY',
        entityId: record.ACTIVITY_ID,
        newValue: record,
        requestId: requestId,
        result: 'SUCCESS',
      });
      return { ok: true, data: record };
    });
  },

  performFieldAction(payload, actorUserId, requestId) {
    const activityId = String(payload.activityId || '').trim();
    const action = String(payload.action || '').trim(); // checkIn | checkOut | submitEvidence | completeFieldTask
    if (!activityId || !action) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'activityId and action are required' };
    }

    let uploadedFileId = '';
    if (payload.fileName && payload.mimeType && payload.base64Data) {
      const existingList = SheetRepo.readTable(CONFIG.SHEETS.FIELD_ACTIVITIES).rows;
      const target = existingList.find((r) => String(r.ACTIVITY_ID) === activityId);
      if (!target) {
        return { ok: false, errorCode: 'NOT_FOUND', message: 'Field activity not found' };
      }
      const uploadRes = DriveService.uploadFile(
        {
          projectId: target.PROJECT_ID,
          taskId: target.TASK_ID,
          folderType: '06_DELIVERY',
          fileName: payload.fileName,
          mimeType: payload.mimeType,
          base64Data: payload.base64Data,
        },
        actorUserId,
        requestId
      );
      if (!uploadRes.ok) {
        return uploadRes;
      }
      uploadedFileId = uploadRes.data.DRIVE_FILE_ID;
    }

    return SheetRepo.withScriptLock(() => {
      const table = SheetRepo.readTable(CONFIG.SHEETS.FIELD_ACTIVITIES);
      const existing = table.rows.find((r) => String(r.ACTIVITY_ID) === activityId);
      if (!existing) {
        return { ok: false, errorCode: 'NOT_FOUND', message: 'Field activity not found' };
      }

      const now = new Date().toISOString();
      let nextStatus = existing.FIELD_TASK_STATUS;
      let checkInAt = existing.CHECKIN_AT;
      let checkOutAt = existing.CHECKOUT_AT;

      if (action === 'checkIn') {
        nextStatus = 'CHECKED_IN';
        checkInAt = now;
      } else if (action === 'checkOut') {
        nextStatus = 'CHECKED_OUT';
        checkOutAt = now;
      } else if (action === 'completeFieldTask') {
        nextStatus = 'COMPLETED';
        if (!checkOutAt) checkOutAt = now;
      }

      const hasGps = payload.latitude !== undefined && payload.longitude !== undefined;
      const updated = Object.assign({}, existing, {
        FIELD_TASK_STATUS: nextStatus,
        NOTES: payload.notes !== undefined ? String(payload.notes).trim() : existing.NOTES,
        LATITUDE: hasGps ? payload.latitude : existing.LATITUDE,
        LONGITUDE: hasGps ? payload.longitude : existing.LONGITUDE,
        GPS_ACCURACY: payload.gpsAccuracy !== undefined ? payload.gpsAccuracy : existing.GPS_ACCURACY,
        CAPTURED_AT: hasGps ? now : existing.CAPTURED_AT,
        CHECKIN_AT: checkInAt,
        CHECKOUT_AT: checkOutAt,
        EVIDENCE_FILE_ID: uploadedFileId || existing.EVIDENCE_FILE_ID,
        UPDATED_AT: now,
      });
      delete updated._rowNumber;

      SheetRepo.updateRecordByRow(CONFIG.SHEETS.FIELD_ACTIVITIES, table.headers, existing._rowNumber, updated);
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'FIELDSNAP_' + action.toUpperCase(),
        entityType: 'FIELD_ACTIVITY',
        entityId: activityId,
        oldValue: existing,
        newValue: updated,
        requestId: requestId,
        result: 'SUCCESS',
      });

      return { ok: true, data: updated };
    });
  },
};
