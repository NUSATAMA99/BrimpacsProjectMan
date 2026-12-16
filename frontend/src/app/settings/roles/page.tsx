'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, RefreshCw, Shield } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import type { ApiResponse } from '@/types/api';
import type { RoleRecord } from '@/types/user';

async function fetchRoles(): Promise<RoleRecord[]> {
  const res = await fetch('/api/roles');
  const body = (await res.json()) as ApiResponse<RoleRecord[]>;
  if (!body.success) {
    throw new Error(body.message || 'Failed to load roles');
  }
  return body.data;
}

export default function RolesSettingsPage() {
  const rolesQuery = useQuery({
    queryKey: ['roles'],
    queryFn: fetchRoles,
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
              <Shield className="h-4 w-4" /> MODULE 08 — SETTINGS / ROLES &amp; PERMISSIONS
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Roles &amp; Access Matrix</h1>
            <p className="mt-1 text-sm text-slate-600">
              System roles and module permissions loaded from Google Sheets.
            </p>
          </div>
          <Link
            href="/settings/users"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Users
          </Link>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {rolesQuery.isLoading ? (
            <div className="py-10 text-center text-sm text-slate-500">Loading roles...</div>
          ) : rolesQuery.isError ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-rose-600">
                {(rolesQuery.error as Error).message || 'Failed to load roles.'}
              </p>
              <button
                type="button"
                onClick={() => rolesQuery.refetch()}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-4 w-4" /> Retry
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {(rolesQuery.data || []).map((role) => (
                <div key={role.ROLE_ID} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{role.ROLE_NAME}</span>
                    <span className="rounded-full bg-[var(--brand-lavender)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--brand-primary)]">
                      {role.ROLE_KEY}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{role.DESCRIPTION}</p>
                  {role.permissions && role.permissions.length > 0 && (
                    <div className="mt-3 space-y-1 border-t border-slate-100 pt-2">
                      {role.permissions.map((p) => (
                        <div
                          key={p.PERMISSION_ID}
                          className="flex items-center justify-between text-xs text-slate-600"
                        >
                          <span className="font-mono">{p.MODULE}</span>
                          <span>
                            {[
                              p.CAN_VIEW === 'TRUE' && 'View',
                              p.CAN_CREATE === 'TRUE' && 'Create',
                              p.CAN_EDIT === 'TRUE' && 'Edit',
                              p.CAN_APPROVE === 'TRUE' && 'Approve',
                            ]
                              .filter(Boolean)
                              .join(' · ') || 'None'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
