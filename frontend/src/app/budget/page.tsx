'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Plus, Wallet, X } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import type { ApiResponse } from '@/types/api';
import type { BudgetSummaryData, VendorRecord } from '@/types/budget';
import type { ProjectRecord } from '@/types/project';
import type { VariableRecord } from '@/types/user';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body = (await res.json()) as ApiResponse<T>;
  if (!body.success) throw new Error(body.message || 'Failed to load data');
  return body.data;
}

export default function BudgetPage() {
  const queryClient = useQueryClient();
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [prDesc, setPrDesc] = useState('');
  const [prAmount, setPrAmount] = useState('');
  const [txType, setTxType] = useState('EXPENSE');
  const [txDesc, setTxDesc] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchJson<ProjectRecord[]>('/api/projects'),
  });

  const vendorsQuery = useQuery({
    queryKey: ['vendors'],
    queryFn: () => fetchJson<VendorRecord[]>('/api/vendors'),
  });

  const txTypesQuery = useQuery({
    queryKey: ['variables', 'TRANSACTION_TYPE'],
    queryFn: () => fetchJson<VariableRecord[]>('/api/variables?category=TRANSACTION_TYPE'),
  });

  const budgetQuery = useQuery({
    queryKey: ['budget', selectedProjectId],
    queryFn: () =>
      fetchJson<BudgetSummaryData>(
        selectedProjectId ? `/api/budget?projectId=${selectedProjectId}` : '/api/budget'
      ),
  });

  const createPrMutation = useMutation({
    mutationFn: async () => {
      const targetProject = selectedProjectId || projectsQuery.data?.[0]?.PROJECT_ID || '';
      const res = await fetch('/api/budget/purchase-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: targetProject,
          vendorId,
          description: prDesc,
          estimatedAmount: Number(prAmount || 0),
        }),
      });
      const body = (await res.json()) as ApiResponse<unknown>;
      if (!body.success) throw new Error(body.message || 'Failed to create PR');
    },
    onSuccess: () => {
      setPrDesc('');
      setPrAmount('');
      setFeedback({ type: 'success', text: 'Purchase request created.' });
      queryClient.invalidateQueries({ queryKey: ['budget'] });
    },
    onError: (err: Error) => setFeedback({ type: 'error', text: err.message }),
  });

  const approvePrMutation = useMutation({
    mutationFn: async (input: { prId: string; approvalStatus: 'APPROVED' | 'REJECTED' }) => {
      const res = await fetch('/api/budget/purchase-requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const body = (await res.json()) as ApiResponse<unknown>;
      if (!body.success) throw new Error(body.message || 'Failed to update PR');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budget'] });
    },
    onError: (err: Error) => setFeedback({ type: 'error', text: err.message }),
  });

  const createTxMutation = useMutation({
    mutationFn: async () => {
      const targetProject = selectedProjectId || projectsQuery.data?.[0]?.PROJECT_ID || '';
      const res = await fetch('/api/budget/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: targetProject,
          vendorId,
          transactionType: txType,
          description: txDesc,
          amount: Number(txAmount || 0),
        }),
      });
      const body = (await res.json()) as ApiResponse<unknown>;
      if (!body.success) throw new Error(body.message || 'Failed to record transaction');
    },
    onSuccess: () => {
      setTxDesc('');
      setTxAmount('');
      setFeedback({ type: 'success', text: 'Transaction recorded.' });
      queryClient.invalidateQueries({ queryKey: ['budget'] });
    },
    onError: (err: Error) => setFeedback({ type: 'error', text: err.message }),
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
              <Wallet className="h-4 w-4" /> MODULE 05 — BUDGETTRACK
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Budgets &amp; Transactions</h1>
          </div>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All Projects</option>
            {(projectsQuery.data || []).map((p) => (
              <option key={p.PROJECT_ID} value={p.PROJECT_ID}>
                {p.PROJECT_CODE} — {p.PROJECT_NAME}
              </option>
            ))}
          </select>
        </header>

        {feedback && (
          <div
            className={`rounded-xl border p-3 text-xs ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs text-slate-500">Estimated Cost</div>
            <div className="mt-1 text-2xl font-bold text-slate-900">
              {Number(budgetQuery.data?.estimatedCost || 0).toLocaleString('id-ID')}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs text-slate-500">Actual Approved Cost</div>
            <div className="mt-1 text-2xl font-bold text-[var(--brand-primary)]">
              {Number(budgetQuery.data?.actualCost || 0).toLocaleString('id-ID')}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs text-slate-500">Budget Variance</div>
            <div className="mt-1 text-2xl font-bold text-emerald-700">
              {Number(budgetQuery.data?.variance || 0).toLocaleString('id-ID')}
            </div>
          </div>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">New Purchase Request</h2>
            <input
              type="text"
              placeholder="Item / material description"
              value={prDesc}
              onChange={(e) => setPrDesc(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Estimated amount"
                value={prAmount}
                onChange={(e) => setPrAmount(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={vendorId}
                onChange={(e) => setVendorId(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Optional vendor</option>
                {(vendorsQuery.data || []).map((v) => (
                  <option key={v.VENDOR_ID} value={v.VENDOR_ID}>
                    {v.VENDOR_NAME}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              disabled={!prDesc.trim() || !prAmount || createPrMutation.isPending}
              onClick={() => createPrMutation.mutate()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Submit Purchase Request
            </button>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Record Transaction</h2>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={txType}
                onChange={(e) => setTxType(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {(txTypesQuery.data || []).map((v) => (
                  <option key={v.VARIABLE_KEY} value={v.VARIABLE_VALUE}>
                    {v.VARIABLE_LABEL}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Amount"
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="Transaction description"
              value={txDesc}
              onChange={(e) => setTxDesc(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              disabled={!txDesc.trim() || !txAmount || createTxMutation.isPending}
              onClick={() => createTxMutation.mutate()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              <Plus className="h-4 w-4" /> Record Transaction
            </button>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">
            Purchase Requests ({budgetQuery.data?.purchaseRequests.length || 0})
          </h2>
          <div className="divide-y divide-slate-100 text-xs">
            {(budgetQuery.data?.purchaseRequests || []).map((pr) => (
              <div key={pr.PR_ID} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-slate-400 mr-2">{pr.PR_ID}</span>
                  <span className="font-semibold text-slate-900">{pr.DESCRIPTION}</span>
                  <span className="ml-2 text-slate-600">
                    ({Number(pr.ESTIMATED_AMOUNT).toLocaleString('id-ID')})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold">
                    {pr.APPROVAL_STATUS}
                  </span>
                  {pr.APPROVAL_STATUS === 'PENDING' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          approvePrMutation.mutate({ prId: pr.PR_ID, approvalStatus: 'APPROVED' })
                        }
                        className="rounded bg-emerald-50 p-1 text-emerald-700 hover:bg-emerald-100"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          approvePrMutation.mutate({ prId: pr.PR_ID, approvalStatus: 'REJECTED' })
                        }
                        className="rounded bg-rose-50 p-1 text-rose-700 hover:bg-rose-100"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">
            Transaction Ledger ({budgetQuery.data?.transactions.length || 0})
          </h2>
          <div className="divide-y divide-slate-100 text-xs">
            {(budgetQuery.data?.transactions || []).map((tx) => (
              <div key={tx.TRANSACTION_ID} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-mono text-slate-400 mr-2">{tx.TRANSACTION_ID}</span>
                  <span className="font-semibold text-slate-900">{tx.DESCRIPTION}</span>
                  <span className="ml-2 text-slate-500">
                    ({tx.TRANSACTION_TYPE} · {tx.TRANSACTION_DATE})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-slate-900">
                    {Number(tx.AMOUNT).toLocaleString('id-ID')}
                  </span>
                  <span className="rounded-full bg-[var(--brand-lavender)] px-2 py-0.5 font-semibold text-[var(--brand-primary)]">
                    {tx.APPROVAL_STATUS}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
