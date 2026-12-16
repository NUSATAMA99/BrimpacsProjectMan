export interface WorkflowTemplateRecord {
  TEMPLATE_ID: string;
  TEMPLATE_NAME: string;
  PROJECT_TYPE: string;
  STEPS_JSON: string;
  IS_ACTIVE: string;
}

export interface WorkstepRecord {
  WORKSTEP_ID: string;
  PROJECT_ID: string;
  STEP_NAME: string;
  STEP_ORDER: number | string;
  STEP_CATEGORY: string;
  STEP_STATUS: string;
  START_DATE: string;
  DEADLINE: string;
  NOTES: string;
  CREATED_AT: string;
  UPDATED_AT: string;
}

export interface TaskActivityRecord {
  ACTIVITY_ID: string;
  TASK_ID: string;
  WORKSTEP_ID: string;
  PROJECT_ID: string;
  USER_ID: string;
  ACTION_TYPE: string;
  NOTES: string;
  EVIDENCE_FILE_ID: string;
  CREATED_AT: string;
}

export interface TaskRecord {
  TASK_ID: string;
  WORKSTEP_ID: string;
  PROJECT_ID: string;
  TASK_TITLE: string;
  TASK_DESCRIPTION: string;
  PIC_USER_ID: string;
  VENDOR_ID: string;
  TASK_STATUS: string;
  PROGRESS_PCT: number | string;
  DEADLINE: string;
  APPROVAL_STATUS: string;
  REWORK_COUNT: number | string;
  CREATED_AT: string;
  UPDATED_AT: string;
  activities?: TaskActivityRecord[];
}
