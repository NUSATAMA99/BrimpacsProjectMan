'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ExternalLink, FolderKanban, Plus, RefreshCw, X } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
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
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
              <FolderKanban className="h-4 w-4" /> MODULE 02 — PROJECT MANAGEMENT
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Projects</h1>
            <p className="mt-1 text-sm text-slate-600">
              Create and track printing projects with automated Google Drive provisioning.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="search"
              placeholder="Search code or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-secondary)]"
            >
              <Plus className="h-4 w-4" /> New Project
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
          {projectsQuery.isLoading ? (
            <div className="p-10 text-center text-sm text-slate-500">Loading projects...</div>
          ) : projectsQuery.isError ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-rose-600">
                {(projectsQuery.error as Error).message || 'Failed to load projects.'}
              </p>
              <button
                type="button"
                onClick={() => projectsQuery.refetch()}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700"
              >
                <RefreshCw className="h-4 w-4" /> Retry
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No projects found. Click &ldquo;New Project&rdquo; to create your first project.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Project Name</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Drive</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((p) => (
                    <tr key={p.PROJECT_ID} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.PROJECT_CODE}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{p.PROJECT_NAME}</td>
                      <td className="px-4 py-3 text-slate-600">{p.PROJECT_TYPE}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[var(--brand-lavender)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-primary)]">
                          {p.PROJECT_STATUS}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {p.DRIVE_ROOT_URL ? (
                          <a
                            href={p.DRIVE_ROOT_URL}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                          >
                            {p.DRIVE_STATUS} <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-xs text-slate-500">{p.DRIVE_STATUS}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/projects/${p.PROJECT_ID}`}
                          className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                        >
                          Open Detail
                        </Link>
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
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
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
                <label className="block text-xs font-semibold text-slate-700">Project Name</label>
                <input
                  type="text"
                  {...form.register('projectName')}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                {form.formState.errors.projectName && (
                  <p className="mt-1 text-xs text-rose-600">
                    {form.formState.errors.projectName.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Client</label>
                  <select
                    {...form.register('clientId')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {(clientsQuery.data || []).map((c) => (
                      <option key={c.CLIENT_ID} value={c.CLIENT_ID}>
                        {c.CLIENT_NAME}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Project Type</label>
                  <select
                    {...form.register('projectType')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {(typesQuery.data || []).map((v) => (
                      <option key={v.VARIABLE_KEY} value={v.VARIABLE_VALUE}>
                        {v.VARIABLE_LABEL}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Priority</label>
                  <select
                    {...form.register('projectPriority')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  >
                    {(prioritiesQuery.data || []).map((v) => (
                      <option key={v.VARIABLE_KEY} value={v.VARIABLE_VALUE}>
                        {v.VARIABLE_LABEL}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Status</label>
                  <select
                    {...form.register('projectStatus')}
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
                  <label className="block text-xs font-semibold text-slate-700">Start Date</label>
                  <input
                    type="date"
                    {...form.register('startDate')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Deadline</label>
                  <input
                    type="date"
                    {...form.register('deadline')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Project Value</label>
                  <input
                    type="number"
                    {...form.register('projectValue')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Estimated Cost</label>
                  <input
                    type="number"
                    {...form.register('estimatedCost')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  {...form.register('projectDescription')}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-secondary)] disabled:opacity-50"
                >
                  {createMutation.isPending ? 'Creating & Provisioning...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
