'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, AlertTriangle, BarChart3, CheckCircle2, RefreshCw } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import type { ApiResponse } from '@/types/api';
import type { DashboardMetricsData } from '@/types/dashboard';

async function fetchDashboard(): Promise<DashboardMetricsData> {
  const res = await fetch('/api/dashboard');
  const body = (await res.json()) as ApiResponse<DashboardMetricsData>;
  if (!body.success) throw new Error(body.message || 'Failed to load dashboard');
  return body.data;
}

export default function DashboardPage() {
  const query = useQuery({
    queryKey: ['dashboard', 'metrics'],
    queryFn: fetchDashboard,
  });

  const d = query.data;

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
              <BarChart3 className="h-4 w-4" /> MODULE 01 — EXECUTIVE DASHBOARD
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Operational &amp; Financial Overview</h1>
            <p className="mt-1 text-sm text-slate-600">
              Live metrics computed directly from Google Sheets records.
            </p>
          </div>
          <button
            type="button"
            onClick={() => query.refetch()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </header>

        {query.isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading dashboard metrics...
          </div>
        ) : query.isError || !d ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
            <p className="text-sm text-rose-600">
              {(query.error as Error)?.message || 'Failed to load dashboard metrics.'}
            </p>
            <button
              type="button"
              onClick={() => query.refetch()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700"
            >
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="text-xs text-slate-500">Total / Running Projects</div>
                <div className="mt-1 text-2xl font-bold text-slate-900">
                  {d.totalProjects}{' '}
                  <span className="text-sm font-medium text-[var(--brand-primary)]">
                    ({d.runningProjects} running)
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Completed: {d.completedProjects} · Completion: {d.completionRatePct}%
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="text-xs text-slate-500">Total Project Value</div>
                <div className="mt-1 text-2xl font-bold text-slate-900">
                  {d.totalProjectValue.toLocaleString('id-ID')}
                </div>
                <div className="mt-1 text-xs text-emerald-700">
                  Est. Gross Profit: {d.estimatedGrossProfit.toLocaleString('id-ID')}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="text-xs text-slate-500">Actual vs Estimated Cost</div>
                <div className="mt-1 text-2xl font-bold text-[var(--brand-primary)]">
                  {d.actualCost.toLocaleString('id-ID')}
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Est: {d.totalEstimatedCost.toLocaleString('id-ID')} ({d.budgetUtilizationPct}% used)
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="text-xs text-slate-500">Attention Needed</div>
                <div className="mt-1 flex items-center gap-3 text-xl font-bold text-slate-900">
                  <span className="inline-flex items-center gap-1 text-rose-600">
                    <AlertTriangle className="h-4 w-4" /> {d.overdueProjects} overdue
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Pending Purchase Requests: {d.pendingPurchaseRequests}
                </div>
              </div>
            </section>

            {/* Charts & Deadlines */}
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-bold text-slate-900 mb-4">Project Status Distribution</h2>
                {d.statusDistribution.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-500">No project data yet.</div>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={d.statusDistribution}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#5b21b6" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--brand-primary)]" /> Upcoming Deadlines
                </h2>
                {d.upcomingDeadlines.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">
                    No upcoming project deadlines.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {d.upcomingDeadlines.map((p) => (
                      <div key={p.PROJECT_ID} className="py-2.5 flex items-center justify-between">
                        <Link
                          href={`/projects/${p.PROJECT_ID}`}
                          className="font-semibold text-slate-900 hover:text-[var(--brand-primary)]"
                        >
                          {p.PROJECT_CODE} — {p.PROJECT_NAME}
                        </Link>
                        <span className="font-mono text-slate-600">{p.DEADLINE}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* Latest Transactions & Recent Activities */}
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-slate-900">Latest Transactions</h2>
                {d.latestTransactions.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-500">No transactions yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {d.latestTransactions.map((tx) => (
                      <div key={tx.TRANSACTION_ID} className="py-2 flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-slate-900">{tx.DESCRIPTION}</div>
                          <div className="text-slate-500">
                            {tx.TRANSACTION_TYPE} · {tx.TRANSACTION_DATE}
                          </div>
                        </div>
                        <div className="font-bold text-slate-900">
                          {Number(tx.AMOUNT).toLocaleString('id-ID')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[var(--brand-primary)]" /> Recent Audit Activities
                </h2>
                {d.recentActivities.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-500">No activities recorded yet.</div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {d.recentActivities.map((a) => (
                      <div key={a.AUDIT_ID} className="py-2 flex items-center justify-between">
                        <div>
                          <span className="font-mono font-semibold text-[var(--brand-primary)] mr-1.5">
                            {a.ACTION}
                          </span>
                          <span className="text-slate-600">
                            {a.ENTITY_TYPE} ({a.ENTITY_ID})
                          </span>
                        </div>
                        <span className="text-slate-400">{String(a.TIMESTAMP).slice(0, 10)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
