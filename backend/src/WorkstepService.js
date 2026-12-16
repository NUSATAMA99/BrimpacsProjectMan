/**
 * Dynamic Workstep & Task Tracker Service (Module 03).
 * Supports workflow templates, custom steps, subtasks, PIC assignment,
 * evidence/notes, approval/rework tracking, and activity history.
 */
const WorkstepService = {
  getWorkflowTemplates() {
    const { rows } = SheetRepo.readTable(CONFIG.SHEETS.WORKFLOW_TEMPLATES);
    return rows
      .filter((r) => String(r.IS_ACTIVE) === 'TRUE')
      .map((r) => {
        const clean = Object.assign({}, r);
        delete clean._rowNumber;
        return clean;
      });
  },

  getWorksteps(projectId) {
    const { rows } = SheetRepo.readTable(CONFIG.SHEETS.WORKSTEPS);
    return rows
      .filter((w) => String(w.PROJECT_ID) === String(projectId))
      .sort((a, b) => Number(a.STEP_ORDER || 0) - Number(b.STEP_ORDER || 0))
      .map((w) => {
        const clean = Object.assign({}, w);
        delete clean._rowNumber;
        return clean;
      });
  },

  applyWorkflowTemplate(payload, actorUserId, requestId) {
    const projectId = String(payload.projectId || '').trim();
    const templateId = String(payload.templateId || '').trim();
    if (!projectId || !templateId) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'projectId and templateId are required' };
    }

    return SheetRepo.withScriptLock(() => {
      const tplTable = SheetRepo.readTable(CONFIG.SHEETS.WORKFLOW_TEMPLATES);
      const tpl = tplTable.rows.find((t) => String(t.TEMPLATE_ID) === templateId);
      if (!tpl) {
        return { ok: false, errorCode: 'NOT_FOUND', message: 'Workflow template not found' };
      }

      const wsTable = SheetRepo.readTable(CONFIG.SHEETS.WORKSTEPS);
      const existing = wsTable.rows.filter((w) => String(w.PROJECT_ID) === projectId);
      let nextOrder = existing.length + 1;

      const steps = JSON.parse(String(tpl.STEPS_JSON || '[]'));
      const now = new Date().toISOString();
      const created = [];

      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        const record = {
          WORKSTEP_ID: SheetRepo.generateId('WKS'),
          PROJECT_ID: projectId,
          STEP_NAME: String(s.stepName || 'Step ' + nextOrder),
          STEP_ORDER: nextOrder++,
          STEP_CATEGORY: String(s.category || 'PRODUCTION'),
          STEP_STATUS: 'PENDING',
          START_DATE: '',
          DEADLINE: '',
          NOTES: '',
          CREATED_AT: now,
          UPDATED_AT: now,
        };
        SheetRepo.appendRecord(CONFIG.SHEETS.WORKSTEPS, wsTable.headers, record);
        created.push(record);
      }

      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'APPLY_WORKFLOW_TEMPLATE',
        entityType: 'PROJECT',
        entityId: projectId,
        newValue: { templateId: templateId, stepsAdded: created.length },
        requestId: requestId,
        result: 'SUCCESS',
      });

      return { ok: true, data: created };
    });
  },

  createWorkstep(payload, actorUserId, requestId) {
    const projectId = String(payload.projectId || '').trim();
    const stepName = String(payload.stepName || '').trim();
    if (!projectId || !stepName) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'projectId and stepName are required' };
    }

    return SheetRepo.withScriptLock(() => {
      const wsTable = SheetRepo.readTable(CONFIG.SHEETS.WORKSTEPS);
      const existing = wsTable.rows.filter((w) => String(w.PROJECT_ID) === projectId);
      const now = new Date().toISOString();
      const record = {
        WORKSTEP_ID: SheetRepo.generateId('WKS'),
        PROJECT_ID: projectId,
        STEP_NAME: stepName,
        STEP_ORDER: existing.length + 1,
        STEP_CATEGORY: String(payload.stepCategory || 'PRODUCTION').trim(),
        STEP_STATUS: String(payload.stepStatus || 'PENDING').trim(),
        START_DATE: String(payload.startDate || '').trim(),
        DEADLINE: String(payload.deadline || '').trim(),
        NOTES: String(payload.notes || '').trim(),
        CREATED_AT: now,
        UPDATED_AT: now,
      };
      SheetRepo.appendRecord(CONFIG.SHEETS.WORKSTEPS, wsTable.headers, record);
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'CREATE_WORKSTEP',
        entityType: 'WORKSTEP',
        entityId: record.WORKSTEP_ID,
        newValue: record,
        requestId: requestId,
        result: 'SUCCESS',
      });
      return { ok: true, data: record };
    });
  },

  updateWorkstep(payload, actorUserId, requestId) {
    const workstepId = String(payload.workstepId || '').trim();
    if (!workstepId) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'workstepId is required' };
    }

    return SheetRepo.withScriptLock(() => {
      const wsTable = SheetRepo.readTable(CONFIG.SHEETS.WORKSTEPS);
      const existing = wsTable.rows.find((w) => String(w.WORKSTEP_ID) === workstepId);
      if (!existing) {
        return { ok: false, errorCode: 'NOT_FOUND', message: 'Workstep not found' };
      }

      const updated = Object.assign({}, existing, {
        STEP_NAME: payload.stepName !== undefined ? String(payload.stepName).trim() : existing.STEP_NAME,
        STEP_ORDER: payload.stepOrder !== undefined ? Number(payload.stepOrder) : existing.STEP_ORDER,
        STEP_CATEGORY: payload.stepCategory !== undefined ? String(payload.stepCategory).trim() : existing.STEP_CATEGORY,
        STEP_STATUS: payload.stepStatus !== undefined ? String(payload.stepStatus).trim() : existing.STEP_STATUS,
        START_DATE: payload.startDate !== undefined ? String(payload.startDate).trim() : existing.START_DATE,
        DEADLINE: payload.deadline !== undefined ? String(payload.deadline).trim() : existing.DEADLINE,
        NOTES: payload.notes !== undefined ? String(payload.notes).trim() : existing.NOTES,
        UPDATED_AT: new Date().toISOString(),
      });
      delete updated._rowNumber;

      SheetRepo.updateRecordByRow(CONFIG.SHEETS.WORKSTEPS, wsTable.headers, existing._rowNumber, updated);
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'UPDATE_WORKSTEP',
        entityType: 'WORKSTEP',
        entityId: workstepId,
        oldValue: existing,
        newValue: updated,
        requestId: requestId,
        result: 'SUCCESS',
      });
      return { ok: true, data: updated };
    });
  },

  getTasks(projectId) {
    const taskTable = SheetRepo.readTable(CONFIG.SHEETS.TASKS);
    const actTable = SheetRepo.readTable(CONFIG.SHEETS.TASK_ACTIVITIES);
    return taskTable.rows
      .filter((t) => String(t.PROJECT_ID) === String(projectId))
      .map((t) => {
        const clean = Object.assign({}, t);
        delete clean._rowNumber;
        clean.activities = actTable.rows
          .filter((a) => String(a.TASK_ID) === String(t.TASK_ID))
          .map((a) => {
            const act = Object.assign({}, a);
            delete act._rowNumber;
            return act;
          });
        return clean;
      });
  },

  createTask(payload, actorUserId, requestId) {
    const projectId = String(payload.projectId || '').trim();
    const workstepId = String(payload.workstepId || '').trim();
    const taskTitle = String(payload.taskTitle || '').trim();
    if (!projectId || !workstepId || !taskTitle) {
      return {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'projectId, workstepId, and taskTitle are required',
      };
    }

    return SheetRepo.withScriptLock(() => {
      const taskTable = SheetRepo.readTable(CONFIG.SHEETS.TASKS);
      const actTable = SheetRepo.readTable(CONFIG.SHEETS.TASK_ACTIVITIES);
      const now = new Date().toISOString();

      const record = {
        TASK_ID: SheetRepo.generateId('TSK'),
        WORKSTEP_ID: workstepId,
        PROJECT_ID: projectId,
        TASK_TITLE: taskTitle,
        TASK_DESCRIPTION: String(payload.taskDescription || '').trim(),
        PIC_USER_ID: String(payload.picUserId || '').trim(),
        VENDOR_ID: String(payload.vendorId || '').trim(),
        TASK_STATUS: 'TODO',
        PROGRESS_PCT: 0,
        DEADLINE: String(payload.deadline || '').trim(),
        APPROVAL_STATUS: 'PENDING',
        REWORK_COUNT: 0,
        CREATED_AT: now,
        UPDATED_AT: now,
      };
      SheetRepo.appendRecord(CONFIG.SHEETS.TASKS, taskTable.headers, record);

      SheetRepo.appendRecord(CONFIG.SHEETS.TASK_ACTIVITIES, actTable.headers, {
        ACTIVITY_ID: SheetRepo.generateId('ACT'),
        TASK_ID: record.TASK_ID,
        WORKSTEP_ID: workstepId,
        PROJECT_ID: projectId,
        USER_ID: actorUserId,
        ACTION_TYPE: 'CREATED',
        NOTES: 'Task created',
        EVIDENCE_FILE_ID: '',
        CREATED_AT: now,
      });

      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'CREATE_TASK',
        entityType: 'TASK',
        entityId: record.TASK_ID,
        newValue: record,
        requestId: requestId,
        result: 'SUCCESS',
      });

      return { ok: true, data: record };
    });
  },

  updateTask(payload, actorUserId, requestId) {
    const taskId = String(payload.taskId || '').trim();
    if (!taskId) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'taskId is required' };
    }

    return SheetRepo.withScriptLock(() => {
      const taskTable = SheetRepo.readTable(CONFIG.SHEETS.TASKS);
      const actTable = SheetRepo.readTable(CONFIG.SHEETS.TASK_ACTIVITIES);
      const existing = taskTable.rows.find((t) => String(t.TASK_ID) === taskId);
      if (!existing) {
        return { ok: false, errorCode: 'NOT_FOUND', message: 'Task not found' };
      }

      const nextStatus = payload.taskStatus ? String(payload.taskStatus).trim() : existing.TASK_STATUS;
      const nextApproval = payload.approvalStatus
        ? String(payload.approvalStatus).trim()
        : existing.APPROVAL_STATUS;
      const isRework = nextStatus === 'REWORK' && existing.TASK_STATUS !== 'REWORK';

      const updated = Object.assign({}, existing, {
        TASK_TITLE: payload.taskTitle !== undefined ? String(payload.taskTitle).trim() : existing.TASK_TITLE,
        TASK_DESCRIPTION:
          payload.taskDescription !== undefined
            ? String(payload.taskDescription).trim()
            : existing.TASK_DESCRIPTION,
        PIC_USER_ID: payload.picUserId !== undefined ? String(payload.picUserId).trim() : existing.PIC_USER_ID,
        TASK_STATUS: nextStatus,
        PROGRESS_PCT:
          payload.progressPct !== undefined
            ? Number(payload.progressPct)
            : nextStatus === 'DONE'
              ? 100
              : existing.PROGRESS_PCT,
        DEADLINE: payload.deadline !== undefined ? String(payload.deadline).trim() : existing.DEADLINE,
        APPROVAL_STATUS: nextApproval,
        REWORK_COUNT: isRework ? Number(existing.REWORK_COUNT || 0) + 1 : existing.REWORK_COUNT,
        UPDATED_AT: new Date().toISOString(),
      });
      delete updated._rowNumber;

      SheetRepo.updateRecordByRow(CONFIG.SHEETS.TASKS, taskTable.headers, existing._rowNumber, updated);
      SheetRepo.appendRecord(CONFIG.SHEETS.TASK_ACTIVITIES, actTable.headers, {
        ACTIVITY_ID: SheetRepo.generateId('ACT'),
        TASK_ID: taskId,
        WORKSTEP_ID: existing.WORKSTEP_ID,
        PROJECT_ID: existing.PROJECT_ID,
        USER_ID: actorUserId,
        ACTION_TYPE: payload.actionType || (isRework ? 'REWORK_REQUESTED' : 'UPDATED'),
        NOTES: String(payload.notes || 'Status: ' + nextStatus),
        EVIDENCE_FILE_ID: String(payload.evidenceFileId || ''),
        CREATED_AT: new Date().toISOString(),
      });

      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'UPDATE_TASK',
        entityType: 'TASK',
        entityId: taskId,
        oldValue: existing,
        newValue: updated,
        requestId: requestId,
        result: 'SUCCESS',
      });

      return { ok: true, data: updated };
    });
  },
};
