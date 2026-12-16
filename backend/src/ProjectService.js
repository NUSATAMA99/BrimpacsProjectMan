/**
 * Project Management Service (Module 02).
 * Uses stable PROJECT_IDs and triggers idempotent Google Drive provisioning.
 */
const ProjectService = {
  getProjects() {
    const { rows } = SheetRepo.readTable(CONFIG.SHEETS.PROJECT_LIST);
    return rows.map((r) => {
      const copy = Object.assign({}, r);
      delete copy._rowNumber;
      return copy;
    });
  },

  getProjectById(projectId) {
    const { rows } = SheetRepo.readTable(CONFIG.SHEETS.PROJECT_LIST);
    const proj = rows.find((p) => String(p.PROJECT_ID) === String(projectId));
    if (!proj) {
      return { ok: false, errorCode: 'NOT_FOUND', message: 'Project not found' };
    }
    const clean = Object.assign({}, proj);
    delete clean._rowNumber;
    return { ok: true, data: clean };
  },

  createProject(payload, actorUserId, requestId) {
    const projectName = String(payload.projectName || '').trim();
    const clientId = String(payload.clientId || '').trim();
    const projectType = String(payload.projectType || '').trim();

    if (!projectName || !clientId || !projectType) {
      return {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'Project name, client, and project type are required',
      };
    }

    const created = SheetRepo.withScriptLock(() => {
      const { headers, rows } = SheetRepo.readTable(CONFIG.SHEETS.PROJECT_LIST);
      const year = new Date().getFullYear();
      const seq = ('000' + (rows.length + 1)).slice(-3);
      const projectId = SheetRepo.generateId('PRJ');
      const projectCode = 'PRJ-' + year + '-' + seq;
      const now = new Date().toISOString();

      const record = {
        PROJECT_ID: projectId,
        PROJECT_CODE: projectCode,
        PROJECT_NAME: projectName,
        CLIENT_ID: clientId,
        PROJECT_TYPE: projectType,
        PROJECT_DESCRIPTION: String(payload.projectDescription || '').trim(),
        PROJECT_PRIORITY: String(payload.projectPriority || 'MEDIUM').trim(),
        PROJECT_STATUS: String(payload.projectStatus || 'PLANNING').trim(),
        START_DATE: String(payload.startDate || '').trim(),
        DEADLINE: String(payload.deadline || '').trim(),
        PROJECT_VALUE: Number(payload.projectValue || 0),
        ESTIMATED_COST: Number(payload.estimatedCost || 0),
        ACTUAL_COST: 0,
        PROJECT_MANAGER: String(payload.projectManager || actorUserId || ''),
        DEPARTMENT_ID: String(payload.departmentId || '').trim(),
        DRIVE_ROOT_ID: '',
        DRIVE_ROOT_URL: '',
        DRIVE_STATUS: 'PENDING',
        DRIVE_CREATED_AT: '',
        DRIVE_ERROR: '',
        CREATED_AT: now,
        UPDATED_AT: now,
      };

      SheetRepo.appendRecord(CONFIG.SHEETS.PROJECT_LIST, headers, record);
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'CREATE_PROJECT',
        entityType: 'PROJECT',
        entityId: projectId,
        newValue: record,
        requestId: requestId,
        result: 'SUCCESS',
      });
      return record;
    });

    // Attempt initial Drive provisioning; failure does not roll back project creation
    // and can be retried idempotently from Project Detail.
    const driveRes = DriveService.provisionProjectFolders(
      created.PROJECT_ID,
      actorUserId,
      requestId
    );
    if (driveRes.ok) {
      created.DRIVE_ROOT_ID = driveRes.data.driveRootId;
      created.DRIVE_ROOT_URL = driveRes.data.driveRootUrl;
      created.DRIVE_STATUS = 'COMPLETED';
    } else {
      created.DRIVE_STATUS = 'FAILED';
      created.DRIVE_ERROR = driveRes.message;
    }

    return { ok: true, data: created };
  },

  updateProject(payload, actorUserId, requestId) {
    const projectId = String(payload.projectId || '').trim();
    if (!projectId) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'projectId is required' };
    }

    return SheetRepo.withScriptLock(() => {
      const { headers, rows } = SheetRepo.readTable(CONFIG.SHEETS.PROJECT_LIST);
      const existing = rows.find((p) => String(p.PROJECT_ID) === projectId);
      if (!existing) {
        return { ok: false, errorCode: 'NOT_FOUND', message: 'Project not found' };
      }

      const updated = Object.assign({}, existing, {
        PROJECT_NAME:
          payload.projectName !== undefined
            ? String(payload.projectName).trim()
            : existing.PROJECT_NAME,
        PROJECT_TYPE:
          payload.projectType !== undefined
            ? String(payload.projectType).trim()
            : existing.PROJECT_TYPE,
        PROJECT_DESCRIPTION:
          payload.projectDescription !== undefined
            ? String(payload.projectDescription).trim()
            : existing.PROJECT_DESCRIPTION,
        PROJECT_PRIORITY:
          payload.projectPriority !== undefined
            ? String(payload.projectPriority).trim()
            : existing.PROJECT_PRIORITY,
        PROJECT_STATUS:
          payload.projectStatus !== undefined
            ? String(payload.projectStatus).trim()
            : existing.PROJECT_STATUS,
        START_DATE:
          payload.startDate !== undefined ? String(payload.startDate).trim() : existing.START_DATE,
        DEADLINE:
          payload.deadline !== undefined ? String(payload.deadline).trim() : existing.DEADLINE,
        PROJECT_VALUE:
          payload.projectValue !== undefined
            ? Number(payload.projectValue)
            : existing.PROJECT_VALUE,
        ESTIMATED_COST:
          payload.estimatedCost !== undefined
            ? Number(payload.estimatedCost)
            : existing.ESTIMATED_COST,
        UPDATED_AT: new Date().toISOString(),
      });
      delete updated._rowNumber;

      SheetRepo.updateRecordByRow(
        CONFIG.SHEETS.PROJECT_LIST,
        headers,
        existing._rowNumber,
        updated
      );
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'UPDATE_PROJECT',
        entityType: 'PROJECT',
        entityId: projectId,
        oldValue: existing,
        newValue: updated,
        requestId: requestId,
        result: 'SUCCESS',
      });

      return { ok: true, data: updated };
    });
  },
};
