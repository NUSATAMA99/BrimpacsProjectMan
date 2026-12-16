export interface VendorRecord {
  VENDOR_ID: string;
  VENDOR_NAME: string;
  VENDOR_CATEGORY: string;
  CONTACT_NAME: string;
  PHONE: string;
  EMAIL: string;
  ADDRESS: string;
  STATUS: string;
  CREATED_AT: string;
  UPDATED_AT: string;
}

export interface PurchaseRequestRecord {
  PR_ID: string;
  PROJECT_ID: string;
  WORKSTEP_ID: string;
  TASK_ID: string;
  VENDOR_ID: string;
  REQUESTED_BY: string;
  DESCRIPTION: string;
  ESTIMATED_AMOUNT: number | string;
  APPROVAL_STATUS: string;
  APPROVED_BY: string;
  APPROVED_AT: string;
  NOTES: string;
  CREATED_AT: string;
  UPDATED_AT: string;
}

export interface TransactionRecord {
  TRANSACTION_ID: string;
  PROJECT_ID: string;
  WORKSTEP_ID: string;
  TASK_ID: string;
  VENDOR_ID: string;
  USER_ID: string;
  TRANSACTION_TYPE: string;
  TRANSACTION_DATE: string;
  DESCRIPTION: string;
  AMOUNT: number | string;
  PAYMENT_METHOD: string;
  PAYMENT_STATUS: string;
  APPROVAL_STATUS: string;
  APPROVED_BY: string;
  PARENT_TRANSACTION_ID: string;
  ATTACHMENT_ID: string;
  NOTES: string;
  CREATED_AT: string;
}

export interface BudgetSummaryData {
  projectId: string;
  estimatedCost: number;
  actualCost: number;
  variance: number;
  transactions: TransactionRecord[];
  purchaseRequests: PurchaseRequestRecord[];
}
