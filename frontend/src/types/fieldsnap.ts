export interface FieldActivityRecord {
  ACTIVITY_ID: string;
  PROJECT_ID: string;
  TASK_ID: string;
  RUNNER_USER_ID: string;
  VENDOR_ID: string;
  ACTIVITY_TYPE: string;
  FIELD_TASK_STATUS: string;
  TITLE: string;
  NOTES: string;
  LATITUDE: string | number;
  LONGITUDE: string | number;
  GPS_ACCURACY: string | number;
  CAPTURED_AT: string;
  CHECKIN_AT: string;
  CHECKOUT_AT: string;
  EVIDENCE_FILE_ID: string;
  CREATED_AT: string;
  UPDATED_AT: string;
}
