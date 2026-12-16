'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import type { ApiResponse } from '@/types/api';
import type { VendorRecord } from '@/types/budget';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body = (await res.json()) as ApiResponse<T>;
  if (!body.success) throw new Error(body.message || 'Failed to load data');
  return body.data;
}

export default function VendorsPage() {
  const queryClient = useQueryClient();
  const [vendorName, setVendorName] = useState('');
  const [vendorCategory, setVendorCategory] = useState('PAPER_SUPPLIER');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const vendorsQuery = useQuery({
    queryKey: ['vendors'],
    queryFn: () => fetchJson<VendorRecord[]>('/api/vendors'),
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendorName, vendorCategory, contactName, phone }),
      });
      const body = (await res.json()) as ApiResponse<VendorRecord>;
      if (!body.success) throw new Error(body.message || 'Failed to create vendor');
      return body.data;
    },
    onSuccess: () => {
      setVendorName('');
      setContactName('');
      setPhone('');
      setFeedback({ type: 'success', text: 'Vendor created.' });
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
    },
    onError: (err: Error) => setFeedback({ type: 'error', text: err.message }),
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
            <Building2 className="h-4 w-4" /> MODULE 06 — VENDOR MANAGEMENT
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Vendors</h1>
          <p className="mt-1 text-sm text-slate-600">
            Centralized vendor master linked by <code className="font-mono text-xs">VENDOR_ID</code>.
          </p>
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

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Add Vendor</h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <input
              type="text"
              placeholder="Vendor name"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Category"
              value={vendorCategory}
              onChange={(e) => setVendorCategory(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Contact person"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                disabled={!vendorName.trim() || createMutation.isPending}
                onClick={() => createMutation.mutate()}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--brand-primary)] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {vendorsQuery.isLoading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading vendors...</div>
          ) : !vendorsQuery.data || vendorsQuery.data.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No vendors registered yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Vendor ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vendorsQuery.data.map((v) => (
                    <tr key={v.VENDOR_ID}>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{v.VENDOR_ID}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{v.VENDOR_NAME}</td>
                      <td className="px-4 py-3 text-slate-600">{v.VENDOR_CATEGORY}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {v.CONTACT_NAME || '—'} {v.PHONE ? `(${v.PHONE})` : ''}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          {v.STATUS}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
