import type { TransactionRecord } from '@/types/budget';

export interface DashboardMetricsData {
  totalProjects: number;
  runningProjects: number;
  completedProjects: number;
  pendingProjects: number;
  overdueProjects: number;
  totalProjectValue: number;
  totalEstimatedCost: number;
  actualCost: number;
  estimatedGrossProfit: number;
  budgetUtilizationPct: number;
  completionRatePct: number;
  pendingPurchaseRequests: number;
  statusDistribution: Array<{ status: string; count: number }>;
  upcomingDeadlines: Array<{
    PROJECT_ID: string;
    PROJECT_CODE: string;
    PROJECT_NAME: string;
    DEADLINE: string;
    PROJECT_STATUS: string;
  }>;
  latestTransactions: TransactionRecord[];
  recentActivities: Array<{
    AUDIT_ID: string;
    USER_ID: string;
    ACTION: string;
    ENTITY_TYPE: string;
    ENTITY_ID: string;
    TIMESTAMP: string;
    RESULT: string;
  }>;
}
