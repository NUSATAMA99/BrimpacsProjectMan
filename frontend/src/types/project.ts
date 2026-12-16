export interface ClientRecord {
  CLIENT_ID: string;
  CLIENT_NAME: string;
  CONTACT_NAME: string;
  PHONE: string;
  EMAIL: string;
  ADDRESS: string;
  STATUS: string;
  CREATED_AT: string;
  UPDATED_AT: string;
}

export interface ProjectRecord {
  PROJECT_ID: string;
  PROJECT_CODE: string;
  PROJECT_NAME: string;
  CLIENT_ID: string;
  PROJECT_TYPE: string;
  PROJECT_DESCRIPTION: string;
  PROJECT_PRIORITY: string;
  PROJECT_STATUS: string;
  START_DATE: string;
  DEADLINE: string;
  PROJECT_VALUE: number | string;
  ESTIMATED_COST: number | string;
  ACTUAL_COST: number | string;
  PROJECT_MANAGER: string;
  DEPARTMENT_ID: string;
  DRIVE_ROOT_ID: string;
  DRIVE_ROOT_URL: string;
  DRIVE_STATUS: string;
  DRIVE_CREATED_AT: string;
  DRIVE_ERROR: string;
  CREATED_AT: string;
  UPDATED_AT: string;
}

export interface FolderRegistryRecord {
  FOLDER_REGISTRY_ID: string;
  PROJECT_ID: string;
  FOLDER_TYPE: string;
  DRIVE_FOLDER_ID: string;
  DRIVE_FOLDER_URL: string;
  STATUS: string;
  CREATED_AT: string;
}

export interface FileRegistryRecord {
  FILE_ID: string;
  PROJECT_ID: string;
  WORKSTEP_ID: string;
  TASK_ID: string;
  FOLDER_ID: string;
  DRIVE_FILE_ID: string;
  FILE_NAME: string;
  MIME_TYPE: string;
  UPLOADER_ID: string;
  UPLOADED_AT: string;
  FILE_CATEGORY: string;
  FILE_STATUS: string;
}

export interface ProvisioningStatusData {
  projectId: string;
  driveRootId: string;
  driveRootUrl: string;
  driveStatus: string;
  driveError: string;
  folders: FolderRegistryRecord[];
}
