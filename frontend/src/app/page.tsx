import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex items-center justify-center p-6">
      <div className="max-w-2xl w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-lavender)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
          PHASE 2 — USER, ROLE &amp; MASTER DATA
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
          BRIMPACS Project Manager &amp; Budget Tracker
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Frontend (Next.js App Router + TypeScript) and Backend (Google Apps Script V8) are
          configured with User &amp; Role management backed by Google Sheets.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 text-sm">
          <Link
            href="/dashboard"
            className="rounded-xl border border-slate-200 p-4 hover:border-[var(--brand-primary)] transition-colors"
          >
            <div className="font-semibold text-slate-900">Executive Dashboard</div>
            <div className="mt-1 text-slate-600">
              Live KPIs, charts &amp; activity (<code className="font-mono text-xs">/dashboard</code>)
            </div>
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-slate-200 p-4 hover:border-[var(--brand-primary)] transition-colors"
          >
            <div className="font-semibold text-slate-900">Sign In (Gmail OTP)</div>
            <div className="mt-1 text-slate-600">
              Authenticate registered users (<code className="font-mono text-xs">/login</code>)
            </div>
          </Link>
          <Link
            href="/projects"
            className="rounded-xl border border-slate-200 p-4 hover:border-[var(--brand-primary)] transition-colors"
          >
            <div className="font-semibold text-slate-900">Project Management</div>
            <div className="mt-1 text-slate-600">
              Manage projects &amp; Drive provisioning (<code className="font-mono text-xs">/projects</code>)
            </div>
          </Link>
          <Link
            href="/settings/users"
            className="rounded-xl border border-slate-200 p-4 hover:border-[var(--brand-primary)] transition-colors"
          >
            <div className="font-semibold text-slate-900">User Management</div>
            <div className="mt-1 text-slate-600">
              Manage registered users, roles, and statuses (<code className="font-mono text-xs">/settings/users</code>)
            </div>
          </Link>
          <Link
            href="/settings/roles"
            className="rounded-xl border border-slate-200 p-4 hover:border-[var(--brand-primary)] transition-colors"
          >
            <div className="font-semibold text-slate-900">Roles &amp; Permissions</div>
            <div className="mt-1 text-slate-600">
              Inspect RBAC roles &amp; module permissions (<code className="font-mono text-xs">/settings/roles</code>)
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}
