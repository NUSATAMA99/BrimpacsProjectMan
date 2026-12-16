'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, RefreshCw, Shield, UserCheck, Users, X } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Users &amp; Access</h1>
            <p className="text-sm text-slate-500">
              Manage registered users, roles, and account status backed by Google Sheets.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/settings/roles">
              <Button variant="outline">
                <Shield className="h-4 w-4" /> Roles Matrix
              </Button>
            </Link>
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" /> Add User
            </Button>
          </div>
        </div>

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

        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[var(--brand-primary)]" />
                Registered Users
              </CardTitle>
              <CardDescription>{usersQuery.data?.length || 0} accounts</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {usersQuery.isLoading ? (
              <div className="p-10 text-center text-sm text-slate-500">Loading users...</div>
            ) : usersQuery.isError ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm text-rose-600">
                  {(usersQuery.error as Error).message || 'Failed to load users.'}
                </p>
                <Button variant="outline" size="sm" onClick={() => usersQuery.refetch()}>
                  <RefreshCw className="h-4 w-4" /> Retry
                </Button>
              </div>
            ) : !usersQuery.data || usersQuery.data.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No users registered yet.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersQuery.data.map((u) => (
                    <TableRow key={u.USER_ID}>
                      <TableCell className="font-mono text-xs text-slate-500">
                        {u.USER_ID}
                      </TableCell>
                      <TableCell className="font-semibold text-slate-900">{u.FULL_NAME}</TableCell>
                      <TableCell className="text-slate-600">{u.EMAIL}</TableCell>
                      <TableCell>
                        <Badge variant="purple">
                          <UserCheck className="h-3 w-3" /> {u.ROLE_KEY}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={u.STATUS === 'ACTIVE' ? 'success' : 'neutral'}>
                          {u.STATUS}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => openEditModal(u)}>
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <Input type="email" disabled={Boolean(editingUser)} {...form.register('email')} />
                {form.formState.errors.email && (
                  <p className="mt-1 text-xs text-rose-600">{form.formState.errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <Input type="text" {...form.register('fullName')} />
                {form.formState.errors.fullName && (
                  <p className="mt-1 text-xs text-rose-600">
                    {form.formState.errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                  <Select {...form.register('roleKey')}>
                    {(rolesQuery.data || []).map((r) => (
                      <option key={r.ROLE_KEY} value={r.ROLE_KEY}>
                        {r.ROLE_NAME}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <Select {...form.register('status')}>
                    {(statusesQuery.data || []).map((v) => (
                      <option key={v.VARIABLE_KEY} value={v.VARIABLE_VALUE}>
                        {v.VARIABLE_LABEL}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department ID
                  </label>
                  <Input type="text" {...form.register('departmentId')} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                  <Input type="text" {...form.register('phone')} />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? 'Saving...' : 'Save User'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
