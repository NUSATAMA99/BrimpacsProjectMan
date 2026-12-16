'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, RefreshCw, Shield, UserCheck, Users, X } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import type { ApiResponse } from '@/types/api';
import type { RoleRecord, UserRecord, VariableRecord } from '@/types/user';
import { createUserSchema, type CreateUserInput } from '@/lib/validations/user';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body = (await res.json()) as ApiResponse<T>;
  if (!body.success) {
    throw new Error(body.message || 'Failed to load data');
  }
  return body.data;
}

export default function UsersSettingsPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: () => fetchJson<UserRecord[]>('/api/users'),
  });

  const rolesQuery = useQuery({
    queryKey: ['roles'],
    queryFn: () => fetchJson<RoleRecord[]>('/api/roles'),
  });

  const statusesQuery = useQuery({
    queryKey: ['variables', 'USER_STATUS'],
    queryFn: () => fetchJson<VariableRecord[]>('/api/variables?category=USER_STATUS'),
  });

  const form = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      email: '',
      fullName: '',
      roleKey: 'VIEWER',
      departmentId: '',
      status: 'ACTIVE',
      phone: '',
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (values: CreateUserInput) => {
      const url = editingUser ? `/api/users/${editingUser.USER_ID}` : '/api/users';
      const method = editingUser ? 'PATCH' : 'POST';
      const payload = editingUser
        ? {
            fullName: values.fullName,
            roleKey: values.roleKey,
            departmentId: values.departmentId,
            status: values.status,
            phone: values.phone,
          }
        : values;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json()) as ApiResponse<UserRecord>;
      if (!body.success) {
        throw new Error(body.message || 'Operation failed');
      }
      return body.data;
    },
    onSuccess: () => {
      setFeedback({
        type: 'success',
        text: editingUser ? 'User updated successfully.' : 'User created successfully.',
      });
      setModalOpen(false);
      setEditingUser(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (err: Error) => {
      setFeedback({ type: 'error', text: err.message });
    },
  });

  function openCreateModal() {
    setEditingUser(null);
    setFeedback(null);
    form.reset({
      email: '',
      fullName: '',
      roleKey: rolesQuery.data?.[0]?.ROLE_KEY || 'VIEWER',
      departmentId: '',
      status: statusesQuery.data?.[0]?.VARIABLE_VALUE || 'ACTIVE',
      phone: '',
    });
    setModalOpen(true);
  }

  function openEditModal(user: UserRecord) {
    setEditingUser(user);
    setFeedback(null);
    form.reset({
      email: user.EMAIL,
      fullName: user.FULL_NAME,
      roleKey: user.ROLE_KEY,
      departmentId: user.DEPARTMENT_ID || '',
      status: user.STATUS,
      phone: user.PHONE || '',
    });
    setModalOpen(true);
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
              <Users className="h-4 w-4" /> MODULE 08 — SETTINGS / USER MANAGEMENT
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Users &amp; Access</h1>
            <p className="mt-1 text-sm text-slate-600">
              Manage registered users, roles, and account status backed by Google Sheets.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/settings/roles"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Shield className="h-4 w-4" /> Roles Matrix
            </Link>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-secondary)]"
            >
              <Plus className="h-4 w-4" /> Add User
            </button>
          </div>
        </header>

        {feedback && (
          <div
            className={`rounded-xl border p-4 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {usersQuery.isLoading ? (
            <div className="p-10 text-center text-sm text-slate-500">Loading users...</div>
          ) : usersQuery.isError ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-rose-600">
                {(usersQuery.error as Error).message || 'Failed to load users.'}
              </p>
              <button
                type="button"
                onClick={() => usersQuery.refetch()}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-4 w-4" /> Retry
              </button>
            </div>
          ) : !usersQuery.data || usersQuery.data.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No users registered yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">User ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usersQuery.data.map((u) => (
                    <tr key={u.USER_ID} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{u.USER_ID}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{u.FULL_NAME}</td>
                      <td className="px-4 py-3 text-slate-600">{u.EMAIL}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-lavender)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-primary)]">
                          <UserCheck className="h-3 w-3" /> {u.ROLE_KEY}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            u.STATUS === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {u.STATUS}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEditModal(u)}
                          className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingUser ? 'Edit User' : 'Add New User'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={form.handleSubmit((vals) => saveMutation.mutate(vals))}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700">Email</label>
                <input
                  type="email"
                  disabled={Boolean(editingUser)}
                  {...form.register('email')}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
                />
                {form.formState.errors.email && (
                  <p className="mt-1 text-xs text-rose-600">{form.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  {...form.register('fullName')}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                {form.formState.errors.fullName && (
                  <p className="mt-1 text-xs text-rose-600">
                    {form.formState.errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Role</label>
                  <select
                    {...form.register('roleKey')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {(rolesQuery.data || []).map((r) => (
                      <option key={r.ROLE_KEY} value={r.ROLE_KEY}>
                        {r.ROLE_NAME}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Status</label>
                  <select
                    {...form.register('status')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {(statusesQuery.data || []).map((v) => (
                      <option key={v.VARIABLE_KEY} value={v.VARIABLE_VALUE}>
                        {v.VARIABLE_LABEL}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Department ID</label>
                  <input
                    type="text"
                    {...form.register('departmentId')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Phone</label>
                  <input
                    type="text"
                    {...form.register('phone')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-secondary)] disabled:opacity-50"
                >
                  {saveMutation.isPending ? 'Saving...' : 'Save User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
