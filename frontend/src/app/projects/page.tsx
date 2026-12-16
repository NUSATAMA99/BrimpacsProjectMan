'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ExternalLink, FolderKanban, Plus, RefreshCw, Search, X } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { ApiResponse } from '@/types/api';
import type { ClientRecord, ProjectRecord } from '@/types/project';
import type { VariableRecord } from '@/types/user';
import { createProjectSchema, type CreateProjectInput } from '@/lib/validations/project';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body = (await res.json()) as ApiResponse<T>;
  if (!body.success) throw new Error(body.message || 'Failed to load data');
  return body.data;
}

export default function ProjectsPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchJson<ProjectRecord[]>('/api/projects'),
  });

  const clientsQuery = useQuery({
    queryKey: ['clients'],
    queryFn: () => fetchJson<ClientRecord[]>('/api/clients'),
  });

  const typesQuery = useQuery({
    queryKey: ['variables', 'PROJECT_TYPE'],
    queryFn: () => fetchJson<VariableRecord[]>('/api/variables?category=PROJECT_TYPE'),
  });

  const prioritiesQuery = useQuery({
    queryKey: ['variables', 'PROJECT_PRIORITY'],
    queryFn: () => fetchJson<VariableRecord[]>('/api/variables?category=PROJECT_PRIORITY'),
  });

  const statusesQuery = useQuery({
    queryKey: ['variables', 'PROJECT_STATUS'],
    queryFn: () => fetchJson<VariableRecord[]>('/api/variables?category=PROJECT_STATUS'),
  });

  const form = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      projectName: '',
      clientId: '',
      projectType: '',
      projectDescription: '',
      projectPriority: 'MEDIUM',
      projectStatus: 'PLANNING',
      startDate: '',
      deadline: '',
      projectValue: '0',
      estimatedCost: '0',
    },
  });

  const createMutation = useMutation({
    mutationFn: async (values: CreateProjectInput) => {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const body = (await res.json()) as ApiResponse<ProjectRecord>;
      if (!body.success) throw new Error(body.message || 'Failed to create project');
      return body.data;
    },
    onSuccess: (created) => {
      setFeedback({
        type: 'success',
        text: `Project ${created.PROJECT_CODE} created (Drive status: ${created.DRIVE_STATUS}).`,
      });
      setModalOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err: Error) => {
      setFeedback({ type: 'error', text: err.message });
    },
  });

  function openCreateModal() {
    setFeedback(null);
    form.reset({
      projectName: '',
      clientId: clientsQuery.data?.[0]?.CLIENT_ID || '',
      projectType: typesQuery.data?.[0]?.VARIABLE_VALUE || 'BOOK_PRODUCTION',
      projectDescription: '',
      projectPriority: prioritiesQuery.data?.[1]?.VARIABLE_VALUE || 'MEDIUM',
      projectStatus: statusesQuery.data?.[1]?.VARIABLE_VALUE || 'PLANNING',
      startDate: '',
      deadline: '',
      projectValue: '0',
      estimatedCost: '0',
    });
    setModalOpen(true);
  }

  const filtered = (projectsQuery.data || []).filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(p.PROJECT_NAME).toLowerCase().includes(q) ||
      String(p.PROJECT_CODE).toLowerCase().includes(q)
    );
  });

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Projects</h1>
            <p className="text-sm text-slate-500">
              Manage printing projects with automated Google Drive workspace provisioning.
            </p>
          </div>
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" /> New Project
          </Button>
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
                <FolderKanban className="h-4 w-4 text-[var(--brand-primary)]" />
                Project Directory
              </CardTitle>
              <CardDescription>{filtered.length} projects</CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Input
                type="search"
                placeholder="Search code or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {projectsQuery.isLoading ? (
              <div className="p-12 text-center text-sm text-slate-500">Loading projects...</div>
            ) : projectsQuery.isError ? (
              <div className="p-12 text-center space-y-3">
                <p className="text-sm text-rose-600">
                  {(projectsQuery.error as Error).message || 'Failed to load projects.'}
                </p>
                <Button variant="outline" size="sm" onClick={() => projectsQuery.refetch()}>
                  <RefreshCw className="h-4 w-4" /> Retry
                </Button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No projects found. Click &ldquo;New Project&rdquo; to create your first project.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Project Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Drive</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p) => (
                    <TableRow key={p.PROJECT_ID}>
                      <TableCell className="font-mono text-xs text-slate-600">
                        {p.PROJECT_CODE}
                      </TableCell>
                      <TableCell className="font-semibold text-slate-900">
                        {p.PROJECT_NAME}
                      </TableCell>
                      <TableCell className="text-slate-600 text-xs">{p.PROJECT_TYPE}</TableCell>
                      <TableCell>
                        <Badge variant="purple">{p.PROJECT_STATUS}</Badge>
                      </TableCell>
                      <TableCell>
                        {p.DRIVE_ROOT_URL ? (
                          <a
                            href={p.DRIVE_ROOT_URL}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                          >
                            {p.DRIVE_STATUS} <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <Badge variant="neutral">{p.DRIVE_STATUS}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link
                          href={`/projects/${p.PROJECT_ID}`}
                          className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                        >
                          Open Detail
                        </Link>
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
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">Create New Project</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={form.handleSubmit((vals) => createMutation.mutate(vals))}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Project Name
                </label>
                <Input type="text" {...form.register('projectName')} />
                {form.formState.errors.projectName && (
                  <p className="mt-1 text-xs text-rose-600">
                    {form.formState.errors.projectName.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Client</label>
                  <Select {...form.register('clientId')}>
                    {(clientsQuery.data || []).map((c) => (
                      <option key={c.CLIENT_ID} value={c.CLIENT_ID}>
                        {c.CLIENT_NAME}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project Type
                  </label>
                  <Select {...form.register('projectType')}>
                    {(typesQuery.data || []).map((v) => (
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
                    Priority
                  </label>
                  <Select {...form.register('projectPriority')}>
                    {(prioritiesQuery.data || []).map((v) => (
                      <option key={v.VARIABLE_KEY} value={v.VARIABLE_VALUE}>
                        {v.VARIABLE_LABEL}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <Select {...form.register('projectStatus')}>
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
                    Start Date
                  </label>
                  <Input type="date" {...form.register('startDate')} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Deadline
                  </label>
                  <Input type="date" {...form.register('deadline')} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project Value
                  </label>
                  <Input type="number" {...form.register('projectValue')} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estimated Cost
                  </label>
                  <Input type="number" {...form.register('estimatedCost')} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <Textarea rows={2} {...form.register('projectDescription')} />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Creating & Provisioning...' : 'Create Project'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
