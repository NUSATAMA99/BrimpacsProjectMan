'use client';

import { useState, type ChangeEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, CheckCircle2, MapPin, Navigation, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import type { ApiResponse } from '@/types/api';
import type { FieldActivityRecord } from '@/types/fieldsnap';
import type { ProjectRecord } from '@/types/project';
import type { VariableRecord } from '@/types/user';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body = (await res.json()) as ApiResponse<T>;
  if (!body.success) throw new Error(body.message || 'Failed to load data');
  return body.data;
}

function captureCurrentGps(): Promise<{
  latitude: number;
  longitude: number;
  gpsAccuracy: number;
}> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Browser does not support GPS geolocation.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          gpsAccuracy: Math.round(pos.coords.accuracy),
        }),
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error('Location permission denied. Please enable GPS access to check in/out.'));
        } else {
          reject(new Error(err.message || 'Unable to capture GPS location.'));
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  });
}

export default function FieldSnapPage() {
  const queryClient = useQueryClient();
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [activityType, setActivityType] = useState('VENDOR_VISIT');
  const [notes, setNotes] = useState('');
  const [gpsBusyId, setGpsBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const projectsQuery = useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchJson<ProjectRecord[]>('/api/projects'),
  });

  const typesQuery = useQuery({
    queryKey: ['variables', 'FIELD_ACTIVITY_TYPE'],
    queryFn: () => fetchJson<VariableRecord[]>('/api/variables?category=FIELD_ACTIVITY_TYPE'),
  });

  const activitiesQuery = useQuery({
    queryKey: ['fieldsnap'],
    queryFn: () => fetchJson<FieldActivityRecord[]>('/api/fieldsnap'),
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const targetProject = projectId || projectsQuery.data?.[0]?.PROJECT_ID || '';
      const res = await fetch('/api/fieldsnap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: targetProject,
          title,
          activityType,
          notes,
        }),
      });
      const body = (await res.json()) as ApiResponse<FieldActivityRecord>;
      if (!body.success) throw new Error(body.message || 'Failed to create field task');
      return body.data;
    },
    onSuccess: () => {
      setTitle('');
      setNotes('');
      setFeedback({ type: 'success', text: 'Field task created.' });
      queryClient.invalidateQueries({ queryKey: ['fieldsnap'] });
    },
    onError: (err: Error) => setFeedback({ type: 'error', text: err.message }),
  });

  async function handleFieldAction(
    activityId: string,
    action: 'checkIn' | 'checkOut' | 'completeFieldTask' | 'submitEvidence',
    file?: File
  ) {
    setGpsBusyId(activityId);
    setFeedback(null);
    try {
      const coords = await captureCurrentGps();
      let filePayload: Record<string, string> = {};
      if (file) {
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || '').split(',')[1] || '');
          reader.onerror = () => reject(new Error('Failed to read image file'));
          reader.readAsDataURL(file);
        });
        filePayload = {
          fileName: file.name,
          mimeType: file.type,
          base64Data,
        };
      }

      const res = await fetch(`/api/fieldsnap/${activityId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          ...coords,
          ...filePayload,
        }),
      });
      const body = (await res.json()) as ApiResponse<FieldActivityRecord>;
      if (!body.success) throw new Error(body.message || 'Field action failed');

      setFeedback({
        type: 'success',
        text: `${action} recorded at ${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)} (±${coords.gpsAccuracy}m).`,
      });
      queryClient.invalidateQueries({ queryKey: ['fieldsnap'] });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'GPS action failed',
      });
    } finally {
      setGpsBusyId(null);
    }
  }

  function handleEvidenceUpload(activityId: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      handleFieldAction(activityId, 'submitEvidence', file);
      e.target.value = '';
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-5">
        <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
            <Navigation className="h-4 w-4" /> MODULE 04 — FIELDSNAP (MOBILE-FIRST)
          </div>
          <h1 className="mt-1 text-xl font-bold text-slate-900">Runner &amp; Field Check-In</h1>
          <p className="mt-1 text-xs text-slate-600">
            GPS coordinates are captured only when you tap Check-In, Check-Out, Submit Evidence, or Complete.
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

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">New Field Task</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={projectId || projectsQuery.data?.[0]?.PROJECT_ID || ''}
              onChange={(e) => setProjectId(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {(projectsQuery.data || []).map((p) => (
                <option key={p.PROJECT_ID} value={p.PROJECT_ID}>
                  {p.PROJECT_CODE} — {p.PROJECT_NAME}
                </option>
              ))}
            </select>
            <select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {(typesQuery.data || []).map((v) => (
                <option key={v.VARIABLE_KEY} value={v.VARIABLE_VALUE}>
                  {v.VARIABLE_LABEL}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            placeholder="Task title (e.g. Pickup Art Paper at Vendor A)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            disabled={!title.trim() || createMutation.isPending}
            onClick={() => createMutation.mutate()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-secondary)] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {createMutation.isPending ? 'Creating...' : 'Create Field Task'}
          </button>
        </section>

        <section className="space-y-3">
          {(activitiesQuery.data || []).map((act) => {
            const busy = gpsBusyId === act.ACTIVITY_ID;
            return (
              <div
                key={act.ACTIVITY_ID}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-mono text-slate-500">
                      {act.ACTIVITY_ID} · {act.ACTIVITY_TYPE}
                    </div>
                    <div className="font-bold text-slate-900 text-sm">{act.TITLE}</div>
                  </div>
                  <span className="rounded-full bg-[var(--brand-lavender)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--brand-primary)]">
                    {act.FIELD_TASK_STATUS}
                  </span>
                </div>

                {act.LATITUDE && act.LONGITUDE && (
                  <div className="text-xs text-slate-600 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                    <span>
                      {Number(act.LATITUDE).toFixed(5)}, {Number(act.LONGITUDE).toFixed(5)} (±
                      {act.GPS_ACCURACY}m)
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleFieldAction(act.ACTIVITY_ID, 'checkIn')}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {busy ? 'GPS...' : 'Check-In'}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleFieldAction(act.ACTIVITY_ID, 'checkOut')}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Check-Out
                  </button>
                  <label className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    <Camera className="h-3.5 w-3.5" /> Evidence
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => handleEvidenceUpload(act.ACTIVITY_ID, e)}
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleFieldAction(act.ACTIVITY_ID, 'completeFieldTask')}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </AppShell>
  );
}
