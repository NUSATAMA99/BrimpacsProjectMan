'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Vendor Management</h1>
          <p className="text-sm text-slate-500">
            Centralized vendor master linked by <code className="font-mono text-xs">VENDOR_ID</code>.
          </p>
        </div>

        {feedback && (
          <div
            className={`rounded-xl border p-3.5 text-xs ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Register New Vendor</CardTitle>
              <CardDescription>Add suppliers, printing partners, or finishing vendors</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-4">
              <Input
                type="text"
                placeholder="Vendor name"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
              />
              <Input
                type="text"
                placeholder="Category"
                value={vendorCategory}
                onChange={(e) => setVendorCategory(e.target.value)}
              />
              <Input
                type="text"
                placeholder="Contact person"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
              <div className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <Button
                  disabled={!vendorName.trim() || createMutation.isPending}
                  onClick={() => createMutation.mutate()}
                >
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[var(--brand-primary)]" />
              Vendor Directory
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {vendorsQuery.isLoading ? (
              <div className="p-10 text-center text-sm text-slate-500">Loading vendors...</div>
            ) : !vendorsQuery.data || vendorsQuery.data.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No vendors registered yet.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendorsQuery.data.map((v) => (
                    <TableRow key={v.VENDOR_ID}>
                      <TableCell className="font-mono text-xs text-slate-500">
                        {v.VENDOR_ID}
                      </TableCell>
                      <TableCell className="font-semibold text-slate-900">
                        {v.VENDOR_NAME}
                      </TableCell>
                      <TableCell className="text-slate-600 text-xs">{v.VENDOR_CATEGORY}</TableCell>
                      <TableCell className="text-slate-600 text-xs">
                        {v.CONTACT_NAME || '—'} {v.PHONE ? `(${v.PHONE})` : ''}
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">{v.STATUS}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
