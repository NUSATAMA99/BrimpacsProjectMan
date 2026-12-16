# Function List

> **Status:** `PHASE 1` — Foundation utilities implemented; business modules remain `PROPOSED`.

---

## Implemented Foundation Functions (`IMPLEMENTED` — Phase 1)

| Layer | File | Functions / Symbols | Status |
|---|---|---|---|
| Frontend BFF | `frontend/src/app/api/health/route.ts` | `GET()` | `IMPLEMENTED` |
| Frontend BFF | `frontend/src/lib/gas-client.ts` | `callGasBackend()` | `IMPLEMENTED` |
| Frontend BFF | `frontend/src/lib/env.ts` | `getServerEnv()` | `IMPLEMENTED` |
| Frontend UI | `frontend/src/components/providers/query-provider.tsx` | `QueryProvider()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/Code.js` | `doGet()`, `doPost()` (`health`, `getVariables`, `getUsers`, `createUser`, `updateUser`, `getRoles`) | `IMPLEMENTED` |
| Backend GAS | `backend/src/ReportService.js` | `getDashboardMetrics()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/BudgetService.js` | `getProjectBudget()`, `createPurchaseRequest()`, `approvePurchaseRequest()`, `createTransaction()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/VendorService.js` | `getVendors()`, `createVendor()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/FieldSnapService.js` | `getFieldActivities()`, `createFieldTask()`, `performFieldAction()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/WorkstepService.js` | `getWorkflowTemplates()`, `applyWorkflowTemplate()`, `getWorksteps()`, `createWorkstep()`, `updateWorkstep()`, `getTasks()`, `createTask()`, `updateTask()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/ProjectService.js` | `getProjects()`, `getProjectById()`, `createProject()`, `updateProject()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/DriveService.js` | `provisionProjectFolders()`, `getProvisioningStatus()`, `getProjectFiles()`, `uploadFile()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/ClientService.js` | `getClients()`, `createClient()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/AuthService.js` | `requestOtp()`, `verifyOtp()`, `getCurrentUser()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/UserService.js` | `getUsers()`, `getRoles()`, `createUser()`, `updateUser()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/VariableService.js` | `getVariables()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/AuditService.js` | `recordAuditEvent()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/ResponseUtil.js` | `ResponseUtil.success()`, `ResponseUtil.error()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/SecurityUtil.js` | `SecurityUtil.verifyRequestSecret()` | `IMPLEMENTED` |
| Backend GAS | `backend/src/SheetRepo.js` | `getSpreadsheet()`, `getSheet()`, `withScriptLock()`, `readTable()`, `appendRecord()`, `updateRecordByRow()`, `generateId()` | `IMPLEMENTED` |
| Frontend BFF | `frontend/src/app/api/users/route.ts` | `GET()`, `POST()` | `IMPLEMENTED` |
| Frontend BFF | `frontend/src/app/api/users/[id]/route.ts` | `PATCH()` | `IMPLEMENTED` |
| Frontend BFF | `frontend/src/app/api/roles/route.ts` | `GET()` | `IMPLEMENTED` |
| Frontend BFF | `frontend/src/app/api/variables/route.ts` | `GET()` | `IMPLEMENTED` |

---

## Backend Service Modules (`PROPOSED`)

| Service | Planned Functions | Status |
|---|---|---|
| `AuthService` | `login`, `logout`, `getCurrentUser`, `validateSession`, `authorizeRole` | `PROPOSED` |
| `ProjectService` | `getProjects`, `getProjectById`, `createProject`, `updateProject`, `archiveProject` | `PROPOSED` |
| `WorkstepService` | `getWorksteps`, `createWorkstep`, `updateWorkstep`, `reorderWorksteps` | `PROPOSED` |
| `TaskService` | `getTasks`, `createTask`, `updateTask`, `completeTask`, `approveTask`, `rejectTask` | `PROPOSED` |
| `FieldSnapService` | `createFieldTask`, `checkIn`, `checkOut`, `submitEvidence`, `completeFieldTask`, `getFieldActivities` | `PROPOSED` |
| `BudgetService` | `getProjectBudget`, `createPurchaseRequest`, `approvePurchaseRequest`, `createExpense`, `createPayment`, `createAdjustment`, `getTransactions` | `PROPOSED` |
| `VendorService` | `getVendors`, `getVendorById`, `createVendor`, `updateVendor`, `getVendorHistory` | `PROPOSED` |
| `MasterDataService` | `getMasterData`, `upsertMasterItem` | `PROPOSED` |
| `VariableService` | `getVariables`, `upsertVariable` | `PROPOSED` |
| `DriveService` | `provisionProjectFolders`, `getProvisioningStatus`, `uploadFile`, `getProjectFiles`, `getFileMetadata` | `PROPOSED` |
| `AuditService` | `getAuditLogs`, `recordAuditEvent` | `PROPOSED` |
| `ReportService` | `getDashboardMetrics`, `getFinancialReport` | `PROPOSED` |
