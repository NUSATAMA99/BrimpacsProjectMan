/**
 * Idempotent Google Drive folder provisioning & File Registry service.
 */
const DriveService = {
  _getOrCreateChildFolder(parentFolder, name) {
    const it = parentFolder.getFoldersByName(name);
    if (it.hasNext()) {
      return it.next();
    }
    return parentFolder.createFolder(name);
  },

  _getWorkspaceRoot() {
    const props = PropertiesService.getScriptProperties();
    const savedId = props.getProperty(CONFIG.PROP_KEYS.DRIVE_WORKSPACE_ROOT_ID);
    if (savedId) {
      try {
        return DriveApp.getFolderById(savedId);
      } catch (e) {
        console.warn('Saved workspace root ID inaccessible, recreating:', e);
      }
    }
    const root = DriveService._getOrCreateChildFolder(
      DriveApp.getRootFolder(),
      'BRIMPACS_WORKSPACE'
    );
    props.setProperty(CONFIG.PROP_KEYS.DRIVE_WORKSPACE_ROOT_ID, root.getId());
    DriveService._getOrCreateChildFolder(root, '00_SYSTEM_ASSETS');
    DriveService._getOrCreateChildFolder(root, '01_PROJECTS');
    DriveService._getOrCreateChildFolder(root, '02_SHARED_RESOURCES');
    DriveService._getOrCreateChildFolder(root, '99_ARCHIVED_PROJECTS');
    return root;
  },

  _slugify(text) {
    return String(text || 'PROJECT')
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
  },

  provisionProjectFolders(projectId, actorUserId, requestId) {
    if (!projectId) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'projectId is required' };
    }

    return SheetRepo.withScriptLock(() => {
      const projTable = SheetRepo.readTable(CONFIG.SHEETS.PROJECT_LIST);
      const proj = projTable.rows.find((p) => String(p.PROJECT_ID) === String(projectId));
      if (!proj) {
        return { ok: false, errorCode: 'NOT_FOUND', message: 'Project not found' };
      }

      const updateProjectDriveState = (patch) => {
        const clean = Object.assign({}, proj, patch, { UPDATED_AT: new Date().toISOString() });
        delete clean._rowNumber;
        SheetRepo.updateRecordByRow(
          CONFIG.SHEETS.PROJECT_LIST,
          projTable.headers,
          proj._rowNumber,
          clean
        );
        Object.assign(proj, clean);
      };

      try {
        updateProjectDriveState({ DRIVE_STATUS: 'CREATING_ROOT', DRIVE_ERROR: '' });

        const regTable = SheetRepo.readTable(CONFIG.SHEETS.FOLDER_REGISTRY);
        const existingRegs = regTable.rows.filter(
          (r) => String(r.PROJECT_ID) === String(projectId)
        );

        let rootReg = existingRegs.find((r) => String(r.FOLDER_TYPE) === 'ROOT');
        let projectRootFolder = null;

        if (rootReg && rootReg.DRIVE_FOLDER_ID) {
          try {
            projectRootFolder = DriveApp.getFolderById(rootReg.DRIVE_FOLDER_ID);
          } catch (e) {
            projectRootFolder = null;
          }
        }

        if (!projectRootFolder) {
          const workspace = DriveService._getWorkspaceRoot();
          const projectsDir = DriveService._getOrCreateChildFolder(workspace, '01_PROJECTS');
          const folderName = proj.PROJECT_CODE + '_' + DriveService._slugify(proj.PROJECT_NAME);
          projectRootFolder = DriveService._getOrCreateChildFolder(projectsDir, folderName);

          const rootRecord = {
            FOLDER_REGISTRY_ID: SheetRepo.generateId('FLD'),
            PROJECT_ID: projectId,
            FOLDER_TYPE: 'ROOT',
            DRIVE_FOLDER_ID: projectRootFolder.getId(),
            DRIVE_FOLDER_URL: projectRootFolder.getUrl(),
            STATUS: 'ACTIVE',
            CREATED_AT: new Date().toISOString(),
          };
          SheetRepo.appendRecord(CONFIG.SHEETS.FOLDER_REGISTRY, regTable.headers, rootRecord);
        }

        updateProjectDriveState({
          DRIVE_ROOT_ID: projectRootFolder.getId(),
          DRIVE_ROOT_URL: projectRootFolder.getUrl(),
          DRIVE_STATUS: 'CREATING_SUBFOLDERS',
        });

        const createdFolders = [];
        for (let i = 0; i < CONFIG.DRIVE_SUBFOLDERS.length; i++) {
          const subName = CONFIG.DRIVE_SUBFOLDERS[i];
          const existingSub = existingRegs.find((r) => String(r.FOLDER_TYPE) === subName);
          if (existingSub && existingSub.DRIVE_FOLDER_ID) {
            createdFolders.push(existingSub);
            continue;
          }

          const subFolder = DriveService._getOrCreateChildFolder(projectRootFolder, subName);
          const subRecord = {
            FOLDER_REGISTRY_ID: SheetRepo.generateId('FLD'),
            PROJECT_ID: projectId,
            FOLDER_TYPE: subName,
            DRIVE_FOLDER_ID: subFolder.getId(),
            DRIVE_FOLDER_URL: subFolder.getUrl(),
            STATUS: 'ACTIVE',
            CREATED_AT: new Date().toISOString(),
          };
          SheetRepo.appendRecord(CONFIG.SHEETS.FOLDER_REGISTRY, regTable.headers, subRecord);
          createdFolders.push(subRecord);
        }

        updateProjectDriveState({
          DRIVE_STATUS: 'COMPLETED',
          DRIVE_CREATED_AT: proj.DRIVE_CREATED_AT || new Date().toISOString(),
          DRIVE_ERROR: '',
        });

        AuditService.recordAuditEvent({
          userId: actorUserId,
          action: 'PROVISION_DRIVE_FOLDERS',
          entityType: 'PROJECT',
          entityId: projectId,
          newValue: { driveRootId: projectRootFolder.getId(), subfolders: createdFolders.length },
          requestId: requestId,
          result: 'SUCCESS',
        });

        return {
          ok: true,
          data: {
            projectId: projectId,
            driveRootId: projectRootFolder.getId(),
            driveRootUrl: projectRootFolder.getUrl(),
            driveStatus: 'COMPLETED',
            folders: createdFolders,
          },
        };
      } catch (err) {
        updateProjectDriveState({
          DRIVE_STATUS: 'FAILED',
          DRIVE_ERROR: String(err && err.message ? err.message : err),
        });
        return {
          ok: false,
          errorCode: 'DRIVE_PROVISION_ERROR',
          message: 'Drive provisioning failed: ' + String(err && err.message ? err.message : err),
        };
      }
    });
  },

  getProvisioningStatus(projectId) {
    const projTable = SheetRepo.readTable(CONFIG.SHEETS.PROJECT_LIST);
    const proj = projTable.rows.find((p) => String(p.PROJECT_ID) === String(projectId));
    if (!proj) {
      return { ok: false, errorCode: 'NOT_FOUND', message: 'Project not found' };
    }
    const regTable = SheetRepo.readTable(CONFIG.SHEETS.FOLDER_REGISTRY);
    const folders = regTable.rows
      .filter((r) => String(r.PROJECT_ID) === String(projectId))
      .map((r) => {
        const clean = Object.assign({}, r);
        delete clean._rowNumber;
        return clean;
      });
    return {
      ok: true,
      data: {
        projectId: proj.PROJECT_ID,
        driveRootId: proj.DRIVE_ROOT_ID,
        driveRootUrl: proj.DRIVE_ROOT_URL,
        driveStatus: proj.DRIVE_STATUS,
        driveError: proj.DRIVE_ERROR,
        folders: folders,
      },
    };
  },

  getProjectFiles(projectId) {
    const fileTable = SheetRepo.readTable(CONFIG.SHEETS.FILE_REGISTRY);
    const files = fileTable.rows
      .filter((f) => String(f.PROJECT_ID) === String(projectId) && String(f.FILE_STATUS) !== 'DELETED')
      .map((f) => {
        const clean = Object.assign({}, f);
        delete clean._rowNumber;
        return clean;
      });
    return { ok: true, data: files };
  },

  uploadFile(payload, actorUserId, requestId) {
    const projectId = String(payload.projectId || '').trim();
    const folderType = String(payload.folderType || '01_DESIGN').trim();
    const fileName = String(payload.fileName || '').trim();
    const mimeType = String(payload.mimeType || '').trim();
    const base64Data = String(payload.base64Data || '').trim();

    if (!projectId || !fileName || !mimeType || !base64Data) {
      return {
        ok: false,
        errorCode: 'VALIDATION_ERROR',
        message: 'projectId, fileName, mimeType, and base64Data are required',
      };
    }

    if (CONFIG.ALLOWED_UPLOAD_MIMES.indexOf(mimeType) === -1) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'File type is not allowed' };
    }

    const bytes = Utilities.base64Decode(base64Data);
    if (bytes.length > CONFIG.MAX_UPLOAD_BYTES) {
      return { ok: false, errorCode: 'VALIDATION_ERROR', message: 'File exceeds 10MB limit' };
    }

    return SheetRepo.withScriptLock(() => {
      const regTable = SheetRepo.readTable(CONFIG.SHEETS.FOLDER_REGISTRY);
      const targetReg = regTable.rows.find(
        (r) => String(r.PROJECT_ID) === projectId && String(r.FOLDER_TYPE) === folderType
      );

      if (!targetReg || !targetReg.DRIVE_FOLDER_ID) {
        return {
          ok: false,
          errorCode: 'DRIVE_PROVISION_ERROR',
          message: 'Target project folder is not provisioned yet',
        };
      }

      const folder = DriveApp.getFolderById(targetReg.DRIVE_FOLDER_ID);
      const blob = Utilities.newBlob(bytes, mimeType, fileName);
      const driveFile = folder.createFile(blob);

      const fileTable = SheetRepo.readTable(CONFIG.SHEETS.FILE_REGISTRY);
      const record = {
        FILE_ID: SheetRepo.generateId('FIL'),
        PROJECT_ID: projectId,
        WORKSTEP_ID: String(payload.workstepId || ''),
        TASK_ID: String(payload.taskId || ''),
        FOLDER_ID: targetReg.DRIVE_FOLDER_ID,
        DRIVE_FILE_ID: driveFile.getId(),
        FILE_NAME: fileName,
        MIME_TYPE: mimeType,
        UPLOADER_ID: actorUserId,
        UPLOADED_AT: new Date().toISOString(),
        FILE_CATEGORY: folderType,
        FILE_STATUS: 'ACTIVE',
      };

      SheetRepo.appendRecord(CONFIG.SHEETS.FILE_REGISTRY, fileTable.headers, record);
      AuditService.recordAuditEvent({
        userId: actorUserId,
        action: 'UPLOAD_PROJECT_FILE',
        entityType: 'FILE',
        entityId: record.FILE_ID,
        newValue: { projectId: projectId, fileName: fileName, driveFileId: driveFile.getId() },
        requestId: requestId,
        result: 'SUCCESS',
      });

      return { ok: true, data: record };
    });
  },
};
