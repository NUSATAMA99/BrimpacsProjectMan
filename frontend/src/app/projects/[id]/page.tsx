'use client';

import { Suspense, useState, type ChangeEvent } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, FileUp, FolderOpen, RefreshCw } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import type { ApiResponse } from '@/types/api';
import type {
  FileRegistryRecord,
  ProjectRecord,
  ProvisioningStatusData,
} from '@/types/project';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body = (await res.json()) as ApiResponse<T>;
  if (!body.success) throw new Error(body.message || 'Failed to load data');
  return body.data;
}

const SUBFOLDER_OPTIONS = [
  '01_DESIGN',
  '02_PURCHASING',
  '03_PRINTING',
  '04_FINISHING',
  '05_QC',
  '06_DELIVERY',
  '07_FINANCIAL',
  '08_CLOSING',
];

function ProjectDetailContent() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;
  const queryClient = useQueryClient();
  const [folderType, setFolderType] = useState('01_DESIGN');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const projectQuery = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => fetchJson<ProjectRecord>(`/api/projects/${projectId}`),
  });

  const provisionQuery = useQuery({
    queryKey: ['project', projectId, 'provision'],
    queryFn: () => fetchJson<ProvisioningStatusData>(`/api/projects/${projectId}/provision`),
  });

  const filesQuery = useQuery({
    queryKey: ['project', projectId, 'files'],
    queryFn: () => fetchJson<FileRegistryRecord[]>(`/api/projects/${projectId}/files`),
  });

  const retryProvisionMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/projects/${projectId}/provision`, { method: 'POST' });
      const body = (await res.json()) as ApiResponse<ProvisioningStatusData>;
      if (!body.success) throw new Error(body.message || 'Provisioning failed');
      return body.data;
    },
    onSuccess: () => {
      setFeedback({ type: 'success', text: 'Google Drive folders provisioned.' });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId, 'provision'] });
    },
    onError: (err: Error) => {
      setFeedback({ type: 'error', text: err.message });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const res = String(reader.result || '');
          resolve(res.split(',')[1] || '');
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });

      const res = await fetch(`/api/projects/${projectId}/files`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folderType,
          fileName: file.name,
          mimeType: file.type,
          base64Data,
        }),
      });
      const body = (await res.json()) as ApiResponse<FileRegistryRecord>;
      if (!body.success) throw new Error(body.message || 'Upload failed');
      return body.data;
    },
    onSuccess: (uploaded) => {
      setFeedback({ type: 'success', text: `Uploaded ${uploaded.FILE_NAME} to Drive.` });
      queryClient.invalidateQueries({ queryKey: ['project', projectId, 'files'] });
    },
    onError: (err: Error) => {
      setFeedback({ type: 'error', text: err.message });
    },
  });

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setFeedback(null);
      uploadMutation.mutate(file);
      e.target.value = '';
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Projects
          </Link>
          <Link
            href={`/projects/${projectId}/workflow`}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--brand-secondary)]"
          >
            Open Workstep Tracker
          </Link>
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

        {projectQuery.isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading project details...
          </div>
        ) : projectQuery.isError || !projectQuery.data ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-rose-600">
            {(projectQuery.error as Error)?.message || 'Project not found.'}
          </div>
        ) : (
          <>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-xs font-semibold text-[var(--brand-primary)]">
                    {projectQuery.data.PROJECT_CODE} · {projectQuery.data.PROJECT_ID}
                  </span>
                  <h1 className="mt-1 text-2xl font-bold text-slate-900">
                    {projectQuery.data.PROJECT_NAME}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    {projectQuery.data.PROJECT_DESCRIPTION || 'No description'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[var(--brand-lavender)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                    {projectQuery.data.PROJECT_STATUS}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    {projectQuery.data.PROJECT_PRIORITY}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-100 pt-4 text-sm">
                <div>
                  <div className="text-xs text-slate-500">Type</div>
                  <div className="font-medium text-slate-900">{projectQuery.data.PROJECT_TYPE}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Deadline</div>
                  <div className="font-medium text-slate-900">
                    {projectQuery.data.DEADLINE || '—'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Project Value</div>
                  <div className="font-medium text-slate-900">
                    {Number(projectQuery.data.PROJECT_VALUE || 0).toLocaleString('id-ID')}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Estimated Cost</div>
                  <div className="font-medium text-slate-900">
                    {Number(projectQuery.data.ESTIMATED_COST || 0).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>
            </section>

            {/* Google Drive Provisioning Card */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <FolderOpen className="h-4 w-4 text-[var(--brand-primary)]" /> Google Drive Workspace
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Status: <span className="font-semibold">{provisionQuery.data?.driveStatus || projectQuery.data.DRIVE_STATUS}</span>
                    {provisionQuery.data?.driveError && (
                      <span className="ml-2 text-rose-600">({provisionQuery.data.driveError})</span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {provisionQuery.data?.driveRootUrl && (
                    <a
                      href={provisionQuery.data.driveRootUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Open in Drive <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={retryProvisionMutation.isPending}
                    onClick={() => retryProvisionMutation.mutate()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--brand-secondary)] disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {retryProvisionMutation.isPending ? 'Provisioning...' : 'Sync / Provision Folders'}
                  </button>
                </div>
              </div>

              {provisionQuery.data && provisionQuery.data.folders.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
                  {provisionQuery.data.folders.map((f) => (
                    <a
                      key={f.FOLDER_REGISTRY_ID}
                      href={f.DRIVE_FOLDER_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs hover:border-[var(--brand-primary)]"
                    >
                      <span className="font-mono font-medium text-slate-700">{f.FOLDER_TYPE}</span>
                      <ExternalLink className="h-3 w-3 text-slate-400" />
                    </a>
                  ))}
                </div>
              )}
            </section>

            {/* File Registry Card */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-slate-900">Project Files</h2>
                <div className="flex items-center gap-2">
                  <select
                    value={folderType}
                    onChange={(e) => setFolderType(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  >
                    {SUBFOLDER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--brand-secondary)]">
                    <FileUp className="h-3.5 w-3.5" />
                    {uploadMutation.isPending ? 'Uploading...' : 'Upload File'}
                    <input type="file" className="hidden" onChange={handleFileChange} />
                  </label>
                </div>
              </div>

              {filesQuery.isLoading ? (
                <div className="py-6 text-center text-xs text-slate-500">Loading files...</div>
              ) : !filesQuery.data || filesQuery.data.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  No files uploaded to this project yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 text-xs">
                  {filesQuery.data.map((file) => (
                    <div key={file.FILE_ID} className="py-2.5 flex items-center justify-between">
                      <div>
                        <div className="font-medium text-slate-900">{file.FILE_NAME}</div>
                        <div className="text-slate-500">
                          {file.FILE_CATEGORY} · {file.MIME_TYPE}
                        </div>
                      </div>
                      <a
                        href={`https://drive.google.com/file/d/${file.DRIVE_FILE_ID}/view`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--brand-primary)] hover:underline"
                      >
                        View <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}

export default function ProjectDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--background)] p-10 text-center text-sm text-slate-500">
          Loading project...
        </div>
      }
    >
      <ProjectDetailContent />
    </Suspense>
  );
}
