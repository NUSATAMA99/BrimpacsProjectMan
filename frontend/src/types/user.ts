export interface UserRecord {
  USER_ID: string;
  EMAIL: string;
  FULL_NAME: string;
  ROLE_KEY: string;
  DEPARTMENT_ID: string;
  STATUS: string;
  PHONE: string;
  LAST_LOGIN_AT: string;
  CREATED_AT: string;
  UPDATED_AT: string;
}

export interface PermissionRecord {
  PERMISSION_ID: string;
  ROLE_KEY: string;
  MODULE: string;
  CAN_VIEW: string;
  CAN_CREATE: string;
  CAN_EDIT: string;
  CAN_APPROVE: string;
  UPDATED_AT: string;
}

export interface RoleRecord {
  ROLE_ID: string;
  ROLE_KEY: string;
  ROLE_NAME: string;
  DESCRIPTION: string;
  IS_SYSTEM: string;
  IS_ACTIVE: string;
  CREATED_AT: string;
  UPDATED_AT: string;
  permissions?: PermissionRecord[];
}

export interface VariableRecord {
  VARIABLE_ID: string;
  CATEGORY: string;
  VARIABLE_KEY: string;
  VARIABLE_LABEL: string;
  VARIABLE_VALUE: string;
  DESCRIPTION: string;
  SORT_ORDER: string | number;
  IS_ACTIVE: string;
}
