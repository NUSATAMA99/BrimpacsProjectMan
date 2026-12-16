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
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  FolderKanban,
  RefreshCw,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Executive Dashboard
            </h1>
            <p className="text-sm text-slate-500">
              Live operational &amp; financial KPIs derived from Google Sheets.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
          </Button>
        </div>

        {query.isLoading ? (
          <Card>
            <CardContent className="py-14 text-center text-sm text-slate-500">
              Loading dashboard metrics...
            </CardContent>
          </Card>
        ) : query.isError || !d ? (
          <Card>
            <CardContent className="py-14 text-center space-y-3">
              <p className="text-sm text-rose-600">
                {(query.error as Error)?.message || 'Failed to load dashboard metrics.'}
              </p>
              <Button variant="outline" size="sm" onClick={() => query.refetch()}>
                <RefreshCw className="h-4 w-4" /> Retry
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* TailAdmin KPI Cards */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Total Projects</span>
                    <div className="h-9 w-9 rounded-xl bg-[var(--brand-lavender)] text-[var(--brand-primary)] flex items-center justify-center">
                      <FolderKanban className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-3 text-2xl font-bold text-slate-900">{d.totalProjects}</div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                    <Badge variant="purple">{d.runningProjects} Running</Badge>
                    <span>{d.completionRatePct}% Completed</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Project Value</span>
                    <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <TrendingUp className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-3 text-2xl font-bold text-slate-900">
                    Rp {d.totalProjectValue.toLocaleString('id-ID')}
                  </div>
                  <div className="mt-2 text-xs text-emerald-700 font-medium">
                    Est. Gross Profit: Rp {d.estimatedGrossProfit.toLocaleString('id-ID')}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Budget Utilization</span>
                    <div className="h-9 w-9 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
                      <Wallet className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-3 text-2xl font-bold text-slate-900">
                    {d.budgetUtilizationPct}%
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--brand-primary)]"
                      style={{ width: `${Math.min(100, d.budgetUtilizationPct)}%` }}
                    />
                  </div>
                  <div className="mt-1.5 text-[11px] text-slate-500">
                    Actual: Rp {d.actualCost.toLocaleString('id-ID')}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">Alerts &amp; Approvals</span>
                    <div className="h-9 w-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="mt-3 text-2xl font-bold text-slate-900">
                    {d.overdueProjects} <span className="text-sm font-normal text-slate-500">Overdue</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-500">
                    Pending Purchase Requests: <span className="font-semibold text-slate-900">{d.pendingPurchaseRequests}</span>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Charts & Deadlines */}
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-7">
                <CardHeader>
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-[var(--brand-primary)]" />
                      Project Status Distribution
                    </CardTitle>
                    <CardDescription>Breakdown of all projects by current status</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  {d.statusDistribution.length === 0 ? (
                    <div className="py-16 text-center text-xs text-slate-500">
                      No project data yet. Create a project to see status distribution.
                    </div>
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
                </CardContent>
              </Card>

              <Card className="lg:col-span-5">
                <CardHeader>
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[var(--brand-primary)]" />
                      Upcoming Deadlines
                    </CardTitle>
                    <CardDescription>Next 5 active projects by deadline</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {d.upcomingDeadlines.length === 0 ? (
                    <div className="p-10 text-center text-xs text-slate-500">
                      No upcoming deadlines.
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Project</TableHead>
                          <TableHead>Deadline</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {d.upcomingDeadlines.map((p) => (
                          <TableRow key={p.PROJECT_ID}>
                            <TableCell>
                              <Link
                                href={`/projects/${p.PROJECT_ID}`}
                                className="font-semibold text-slate-900 hover:text-[var(--brand-primary)]"
                              >
                                {p.PROJECT_CODE}
                              </Link>
                              <div className="text-xs text-slate-500">{p.PROJECT_NAME}</div>
                            </TableCell>
                            <TableCell className="font-mono text-xs text-slate-600">
                              {p.DEADLINE}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Latest Transactions & Recent Audit Activities */}
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Latest Transactions</CardTitle>
                  <Link href="/budget" className="text-xs font-semibold text-[var(--brand-primary)] hover:underline">
                    View BudgetTrack
                  </Link>
                </CardHeader>
                <CardContent className="p-0">
                  {d.latestTransactions.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">No transactions yet.</div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Description</TableHead>
                          <TableHead>Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {d.latestTransactions.map((tx) => (
                          <TableRow key={tx.TRANSACTION_ID}>
                            <TableCell>
                              <div className="font-medium text-slate-900 text-xs">{tx.DESCRIPTION}</div>
                              <div className="text-[11px] text-slate-500">
                                {tx.TRANSACTION_TYPE} · {tx.TRANSACTION_DATE}
                              </div>
                            </TableCell>
                            <TableCell className="font-semibold text-xs text-slate-900">
                              Rp {Number(tx.AMOUNT).toLocaleString('id-ID')}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[var(--brand-primary)]" />
                    Recent Audit Activities
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {d.recentActivities.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">No activities yet.</div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Action</TableHead>
                          <TableHead>Entity</TableHead>
                          <TableHead>Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {d.recentActivities.map((a) => (
                          <TableRow key={a.AUDIT_ID}>
                            <TableCell>
                              <Badge variant="purple">{a.ACTION}</Badge>
                            </TableCell>
                            <TableCell className="text-xs text-slate-600">
                              {a.ENTITY_TYPE} ({a.ENTITY_ID})
                            </TableCell>
                            <TableCell className="text-xs font-mono text-slate-400">
                              {String(a.TIMESTAMP).slice(0, 10)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
