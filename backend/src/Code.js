/**
 * Entry point for Google Apps Script Web App.
 * Routes requests from Next.js BFF using standardized JSON envelopes.
 */
function doGet(e) {
  const params = (e && e.parameter) || {};
  const requestId = params.requestId || Utilities.getUuid();

  if (params.action === 'health') {
    return ResponseUtil.success(
      {
        service: 'brimpacs-gas-backend',
        runtime: 'V8',
        spreadsheetId: CONFIG.SPREADSHEET_ID,
        timestamp: new Date().toISOString(),
      },
      'Apps Script backend is reachable',
      requestId
    );
  }

  return ResponseUtil.error('Unsupported GET action', 'VALIDATION_ERROR', requestId);
}

function doPost(e) {
  let requestId = Utilities.getUuid();
  try {
    const body = e && e.postData && e.postData.contents ? JSON.parse(e.postData.contents) : {};
    requestId = body.requestId || requestId;

    const authCheck = SecurityUtil.verifyRequestSecret(body.secret);
    if (!authCheck.ok) {
      return ResponseUtil.error(authCheck.message, authCheck.errorCode, requestId);
    }

    const payload = body.payload || {};
    const actorUserId = body.actorUserId || '';

    switch (body.action) {
      case 'health':
        return ResponseUtil.success(
          {
            service: 'brimpacs-gas-backend',
            authenticated: true,
            timestamp: new Date().toISOString(),
          },
          'Authenticated health check passed',
          requestId
        );

      case 'requestOtp': {
        const res = AuthService.requestOtp(payload, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'OTP sent to registered email', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'verifyOtp': {
        const res = AuthService.verifyOtp(payload, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'OTP verified', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getCurrentUser': {
        const res = AuthService.getCurrentUser(actorUserId || payload.userId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Current user loaded', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getVariables':
        return ResponseUtil.success(
          VariableService.getVariables(payload.category),
          'Variables loaded',
          requestId
        );

      case 'getUsers':
        return ResponseUtil.success(UserService.getUsers(), 'Users loaded', requestId);

      case 'createUser': {
        const res = UserService.createUser(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'User created', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'updateUser': {
        const res = UserService.updateUser(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'User updated', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getRoles':
        return ResponseUtil.success(UserService.getRoles(), 'Roles loaded', requestId);

      case 'getClients':
        return ResponseUtil.success(ClientService.getClients(), 'Clients loaded', requestId);

      case 'createClient': {
        const res = ClientService.createClient(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Client created', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getProjects':
        return ResponseUtil.success(ProjectService.getProjects(), 'Projects loaded', requestId);

      case 'getProjectById': {
        const res = ProjectService.getProjectById(payload.projectId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Project loaded', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'createProject': {
        const res = ProjectService.createProject(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Project created', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'updateProject': {
        const res = ProjectService.updateProject(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Project updated', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'provisionProjectFolders': {
        const res = DriveService.provisionProjectFolders(payload.projectId, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Drive folders provisioned', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getProvisioningStatus': {
        const res = DriveService.getProvisioningStatus(payload.projectId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Provisioning status loaded', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getProjectFiles': {
        const res = DriveService.getProjectFiles(payload.projectId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Project files loaded', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'uploadFile': {
        const res = DriveService.uploadFile(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'File uploaded', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getWorkflowTemplates':
        return ResponseUtil.success(
          WorkstepService.getWorkflowTemplates(),
          'Workflow templates loaded',
          requestId
        );

      case 'getWorksteps':
        return ResponseUtil.success(
          WorkstepService.getWorksteps(payload.projectId),
          'Worksteps loaded',
          requestId
        );

      case 'applyWorkflowTemplate': {
        const res = WorkstepService.applyWorkflowTemplate(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Workflow template applied', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'createWorkstep': {
        const res = WorkstepService.createWorkstep(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Workstep created', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'updateWorkstep': {
        const res = WorkstepService.updateWorkstep(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Workstep updated', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getTasks':
        return ResponseUtil.success(
          WorkstepService.getTasks(payload.projectId),
          'Tasks loaded',
          requestId
        );

      case 'createTask': {
        const res = WorkstepService.createTask(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Task created', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'updateTask': {
        const res = WorkstepService.updateTask(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Task updated', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getFieldActivities':
        return ResponseUtil.success(
          FieldSnapService.getFieldActivities(payload.projectId),
          'Field activities loaded',
          requestId
        );

      case 'createFieldTask': {
        const res = FieldSnapService.createFieldTask(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Field task created', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'performFieldAction': {
        const res = FieldSnapService.performFieldAction(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Field action recorded', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getVendors':
        return ResponseUtil.success(VendorService.getVendors(), 'Vendors loaded', requestId);

      case 'createVendor': {
        const res = VendorService.createVendor(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Vendor created', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getProjectBudget': {
        const res = BudgetService.getProjectBudget(payload.projectId);
        return ResponseUtil.success(res.data, 'Budget loaded', requestId);
      }

      case 'createPurchaseRequest': {
        const res = BudgetService.createPurchaseRequest(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Purchase request created', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'approvePurchaseRequest': {
        const res = BudgetService.approvePurchaseRequest(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Purchase request updated', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'createTransaction': {
        const res = BudgetService.createTransaction(payload, actorUserId, requestId);
        return res.ok
          ? ResponseUtil.success(res.data, 'Transaction recorded', requestId)
          : ResponseUtil.error(res.message, res.errorCode, requestId);
      }

      case 'getDashboardMetrics': {
        const res = ReportService.getDashboardMetrics();
        return ResponseUtil.success(res.data, 'Dashboard metrics loaded', requestId);
      }

      default:
        return ResponseUtil.error('Unknown action', 'VALIDATION_ERROR', requestId);
    }
  } catch (err) {
    console.error('doPost error [' + requestId + ']:', err);
    return ResponseUtil.error('Internal server error', 'INTERNAL_ERROR', requestId);
  }
}
