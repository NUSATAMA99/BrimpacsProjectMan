'use client';

import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Columns3,
  Layers,
  List,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import type { ApiResponse } from '@/types/api';
import type { TaskRecord, WorkflowTemplateRecord, WorkstepRecord } from '@/types/workstep';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body = (await res.json()) as ApiResponse<T>;
  if (!body.success) throw new Error(body.message || 'Failed to load data');
  return body.data;
}

const TASK_COLUMNS = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'REWORK', 'DONE'] as const;

function WorkflowContent() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;
  const queryClient = useQueryClient();

  const [view, setView] = useState<'kanban' | 'list' | 'timeline'>('kanban');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [newStepName, setNewStepName] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskStepId, setNewTaskStepId] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const templatesQuery = useQuery({
    queryKey: ['workflow-templates'],
    queryFn: () => fetchJson<WorkflowTemplateRecord[]>('/api/workflow-templates'),
  });

  const workstepsQuery = useQuery({
    queryKey: ['project', projectId, 'worksteps'],
    queryFn: () => fetchJson<WorkstepRecord[]>(`/api/projects/${projectId}/worksteps`),
  });

  const tasksQuery = useQuery({
    queryKey: ['project', projectId, 'tasks'],
    queryFn: () => fetchJson<TaskRecord[]>(`/api/projects/${projectId}/tasks`),
  });

  const applyTemplateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      const res = await fetch(`/api/projects/${projectId}/worksteps/apply-template`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId }),
      });
      const body = (await res.json()) as ApiResponse<WorkstepRecord[]>;
      if (!body.success) throw new Error(body.message || 'Failed to apply template');
      return body.data;
    },
    onSuccess: (steps) => {
      setFeedback({ type: 'success', text: `Applied template (${steps.length} worksteps added).` });
      queryClient.invalidateQueries({ queryKey: ['project', projectId, 'worksteps'] });
    },
    onError: (err: Error) => setFeedback({ type: 'error', text: err.message }),
  });

  const createStepMutation = useMutation({
    mutationFn: async (stepName: string) => {
      const res = await fetch(`/api/projects/${projectId}/worksteps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stepName }),
      });
      const body = (await res.json()) as ApiResponse<WorkstepRecord>;
      if (!body.success) throw new Error(body.message || 'Failed to add workstep');
      return body.data;
    },
    onSuccess: () => {
      setNewStepName('');
      queryClient.invalidateQueries({ queryKey: ['project', projectId, 'worksteps'] });
    },
    onError: (err: Error) => setFeedback({ type: 'error', text: err.message }),
  });

  const createTaskMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/projects/${projectId}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workstepId: newTaskStepId || workstepsQuery.data?.[0]?.WORKSTEP_ID || '',
          taskTitle: newTaskTitle,
        }),
      });
      const body = (await res.json()) as ApiResponse<TaskRecord>;
      if (!body.success) throw new Error(body.message || 'Failed to add task');
      return body.data;
    },
    onSuccess: () => {
      setNewTaskTitle('');
      queryClient.invalidateQueries({ queryKey: ['project', projectId, 'tasks'] });
    },
    onError: (err: Error) => setFeedback({ type: 'error', text: err.message }),
  });

  const updateTaskMutation = useMutation({
    mutationFn: async (patch: { taskId: string; taskStatus: string; approvalStatus?: string }) => {
      const res = await fetch(`/api/tasks/${patch.taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const body = (await res.json()) as ApiResponse<TaskRecord>;
      if (!body.success) throw new Error(body.message || 'Failed to update task');
      return body.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', projectId, 'tasks'] });
    },
    onError: (err: Error) => setFeedback({ type: 'error', text: err.message }),
  });

  const worksteps = workstepsQuery.data || [];
  const tasks = tasksQuery.data || [];

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/projects/${projectId}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Project Detail
          </Link>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setView('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                view === 'kanban' ? 'bg-[var(--brand-primary)] text-white' : 'text-slate-600'
              }`}
            >
              <Columns3 className="h-3.5 w-3.5" /> Kanban
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                view === 'list' ? 'bg-[var(--brand-primary)] text-white' : 'text-slate-600'
              }`}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setView('timeline')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                view === 'timeline' ? 'bg-[var(--brand-primary)] text-white' : 'text-slate-600'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" /> Timeline
            </button>
          </div>
        </div>

        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
                <Layers className="h-4 w-4" /> MODULE 03 — WORKSTEP TRACKER
              </div>
              <h1 className="mt-1 text-2xl font-bold text-slate-900">Production Workflow</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedTemplateId || templatesQuery.data?.[0]?.TEMPLATE_ID || ''}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              >
                {(templatesQuery.data || []).map((t) => (
                  <option key={t.TEMPLATE_ID} value={t.TEMPLATE_ID}>
                    {t.TEMPLATE_NAME}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={applyTemplateMutation.isPending}
                onClick={() =>
                  applyTemplateMutation.mutate(
                    selectedTemplateId || templatesQuery.data?.[0]?.TEMPLATE_ID || ''
                  )
                }
                className="rounded-lg bg-[var(--brand-primary)] px-3 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-secondary)] disabled:opacity-50"
              >
                {applyTemplateMutation.isPending ? 'Applying...' : 'Apply Template'}
              </button>
            </div>
          </div>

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

          <div className="grid gap-3 md:grid-cols-2 pt-2 border-t border-slate-100">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="New custom workstep name..."
                value={newStepName}
                onChange={(e) => setNewStepName(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                disabled={!newStepName.trim() || createStepMutation.isPending}
                onClick={() => createStepMutation.mutate(newStepName.trim())}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" /> Add Step
              </button>
            </div>
            <div className="flex gap-2">
              <select
                value={newTaskStepId || worksteps[0]?.WORKSTEP_ID || ''}
                onChange={(e) => setNewTaskStepId(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs max-w-[180px]"
              >
                {worksteps.map((w) => (
                  <option key={w.WORKSTEP_ID} value={w.WORKSTEP_ID}>
                    {w.STEP_ORDER}. {w.STEP_NAME}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="New task title..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                disabled={!newTaskTitle.trim() || worksteps.length === 0 || createTaskMutation.isPending}
                onClick={() => createTaskMutation.mutate()}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5" /> Add Task
              </button>
            </div>
          </div>
        </header>

        {view === 'kanban' && (
          <div className="grid gap-4 md:grid-cols-5">
            {TASK_COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.TASK_STATUS === col);
              return (
                <div key={col} className="rounded-2xl border border-slate-200 bg-white p-3 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>{col.replace('_', ' ')}</span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5">{colTasks.length}</span>
                  </div>
                  <div className="space-y-2">
                    {colTasks.map((t) => (
                      <div key={t.TASK_ID} className="rounded-xl border border-slate-200 p-3 text-xs space-y-2">
                        <div className="font-semibold text-slate-900">{t.TASK_TITLE}</div>
                        <div className="text-[11px] text-slate-500">
                          Rework: {t.REWORK_COUNT || 0} · {t.PROGRESS_PCT}%
                        </div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {col !== 'DONE' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateTaskMutation.mutate({
                                  taskId: t.TASK_ID,
                                  taskStatus: 'DONE',
                                  approvalStatus: 'APPROVED',
                                })
                              }
                              className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              <CheckCircle2 className="h-3 w-3" /> Done
                            </button>
                          )}
                          {col !== 'REWORK' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateTaskMutation.mutate({
                                  taskId: t.TASK_ID,
                                  taskStatus: 'REWORK',
                                  approvalStatus: 'REVISION_REQUESTED',
                                })
                              }
                              className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700 hover:bg-amber-100"
                            >
                              <RotateCcw className="h-3 w-3" /> Rework
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {view === 'list' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">Worksteps ({worksteps.length})</h2>
            {worksteps.length === 0 ? (
              <p className="text-xs text-slate-500">
                No worksteps yet. Apply a workflow template or add a custom step above.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {worksteps.map((w) => {
                  const stepTasks = tasks.filter((t) => t.WORKSTEP_ID === w.WORKSTEP_ID);
                  return (
                    <div key={w.WORKSTEP_ID} className="py-3 flex items-center justify-between text-sm">
                      <div>
                        <span className="font-mono text-xs text-slate-400 mr-2">#{w.STEP_ORDER}</span>
                        <span className="font-semibold text-slate-900">{w.STEP_NAME}</span>
                        <span className="ml-2 text-xs text-slate-500">({w.STEP_CATEGORY})</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-slate-500">{stepTasks.length} tasks</span>
                        <span className="rounded-full bg-[var(--brand-lavender)] px-2.5 py-0.5 font-semibold text-[var(--brand-primary)]">
                          {w.STEP_STATUS}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {view === 'timeline' && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">Workflow Timeline</h2>
            <div className="space-y-3 border-l-2 border-[var(--brand-lavender)] pl-4">
              {worksteps.map((w) => (
                <div key={w.WORKSTEP_ID} className="relative text-sm">
                  <div className="font-semibold text-slate-900">
                    {w.STEP_ORDER}. {w.STEP_NAME}
                  </div>
                  <div className="text-xs text-slate-500">
                    Status: {w.STEP_STATUS} · Deadline: {w.DEADLINE || 'Not set'}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}

export default function ProjectWorkflowPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--background)] p-10 text-center text-sm text-slate-500">
          Loading workflow...
        </div>
      }
    >
      <WorkflowContent />
    </Suspense>
  );
}
