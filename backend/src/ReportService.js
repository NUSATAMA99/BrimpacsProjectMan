/**
 * Dashboard & Financial Reporting Service (Module 01).
 * All metrics are derived strictly from Google Sheets data (never hardcoded).
 */
const ReportService = {
  getDashboardMetrics() {
    const projects = SheetRepo.readTable(CONFIG.SHEETS.PROJECT_LIST).rows;
    const transactions = SheetRepo.readTable(CONFIG.SHEETS.TRANSACTIONS).rows;
    const prs = SheetRepo.readTable(CONFIG.SHEETS.PURCHASE_REQUESTS).rows;
    const audits = SheetRepo.readTable(CONFIG.SHEETS.AUDIT_LOGS).rows;

    const todayIso = new Date().toISOString().slice(0, 10);
    let runningProjects = 0;
    let completedProjects = 0;
    let pendingProjects = 0;
    let overdueProjects = 0;
    let totalProjectValue = 0;
    let totalEstimatedCost = 0;
    const statusMap = {};

    for (let i = 0; i < projects.length; i++) {
      const p = projects[i];
      const st = String(p.PROJECT_STATUS || 'UNKNOWN');
      statusMap[st] = (statusMap[st] || 0) + 1;

      if (st === 'RUNNING') runningProjects++;
      if (st === 'COMPLETED') completedProjects++;
      if (st === 'DRAFT' || st === 'PLANNING') pendingProjects++;
      if (p.DEADLINE && String(p.DEADLINE) < todayIso && st !== 'COMPLETED' && st !== 'ARCHIVED') {
        overdueProjects++;
      }

      totalProjectValue += Number(p.PROJECT_VALUE || 0);
      totalEstimatedCost += Number(p.ESTIMATED_COST || 0);
    }

    const actualCost = transactions
      .filter((t) => String(t.APPROVAL_STATUS) === 'APPROVED')
      .reduce((sum, t) => sum + Number(t.AMOUNT || 0), 0);

    const pendingPurchaseRequests = prs.filter(
      (r) => String(r.APPROVAL_STATUS) === 'PENDING'
    ).length;

    const totalProjects = projects.length;
    const estimatedGrossProfit = totalProjectValue - totalEstimatedCost;
    const budgetUtilizationPct =
      totalEstimatedCost > 0 ? Math.round((actualCost / totalEstimatedCost) * 100) : 0;
    const completionRatePct =
      totalProjects > 0 ? Math.round((completedProjects / totalProjects) * 100) : 0;

    const statusDistribution = Object.keys(statusMap).map((k) => ({
      status: k,
      count: statusMap[k],
    }));

    const upcomingDeadlines = projects
      .filter((p) => p.DEADLINE && p.PROJECT_STATUS !== 'COMPLETED' && p.PROJECT_STATUS !== 'ARCHIVED')
      .sort((a, b) => String(a.DEADLINE).localeCompare(String(b.DEADLINE)))
      .slice(0, 5)
      .map((p) => ({
        PROJECT_ID: p.PROJECT_ID,
        PROJECT_CODE: p.PROJECT_CODE,
        PROJECT_NAME: p.PROJECT_NAME,
        DEADLINE: p.DEADLINE,
        PROJECT_STATUS: p.PROJECT_STATUS,
      }));

    const latestTransactions = transactions
      .slice(-10)
      .reverse()
      .map((t) => {
        const clean = Object.assign({}, t);
        delete clean._rowNumber;
        return clean;
      });

    const recentActivities = audits
      .slice(-10)
      .reverse()
      .map((a) => {
        const clean = Object.assign({}, a);
        delete clean._rowNumber;
        return clean;
      });

    return {
      ok: true,
      data: {
        totalProjects,
        runningProjects,
        completedProjects,
        pendingProjects,
        overdueProjects,
        totalProjectValue,
        totalEstimatedCost,
        actualCost,
        estimatedGrossProfit,
        budgetUtilizationPct,
        completionRatePct,
        pendingPurchaseRequests,
        statusDistribution,
        upcomingDeadlines,
        latestTransactions,
        recentActivities,
      },
    };
  },
};
