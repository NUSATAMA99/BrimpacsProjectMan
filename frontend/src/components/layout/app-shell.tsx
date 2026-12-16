'use client';

import { Suspense, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  Building2,
  FolderKanban,
  LogOut,
  Menu,
  Navigation,
  Shield,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { ApiResponse } from '@/types/api';

interface SessionUser {
  userId: string;
  email: string;
  fullName: string;
  roleKey: string;
}

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/fieldsnap', label: 'FieldSnap', icon: Navigation },
  { href: '/budget', label: 'BudgetTrack', icon: Wallet },
  { href: '/vendors', label: 'Vendors', icon: Building2 },
  { href: '/settings/users', label: 'Users', icon: Users },
  { href: '/settings/roles', label: 'Roles & Access', icon: Shield },
];

function AppShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const res = await fetch('/api/auth/me');
      if (res.status === 401) {
        router.replace('/login');
        return null;
      }
      const body = (await res.json()) as ApiResponse<SessionUser>;
      return body.success ? body.data : null;
    },
    retry: false,
  });

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[var(--background)] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col bg-[var(--brand-secondary)] text-white">
        <div className="p-6 border-b border-white/10">
          <div className="text-xs font-semibold tracking-wider text-cyan-300">BRIMPACS</div>
          <div className="mt-1 text-lg font-bold">Project Manager</div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active ? 'bg-[var(--brand-primary)] text-white' : 'text-purple-100 hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 bg-[var(--brand-secondary)] text-white flex flex-col">
            <div className="p-5 flex items-center justify-between border-b border-white/10">
              <span className="font-bold">BRIMPACS</span>
              <button type="button" onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="p-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                      active ? 'bg-[var(--brand-primary)] text-white' : 'text-purple-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden md:block text-xs font-medium text-slate-500">
            BRIMPACS Operations &amp; Budget Platform
          </div>
          <div className="flex items-center gap-3">
            {meQuery.data ? (
              <>
                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-900">{meQuery.data.fullName}</div>
                  <div className="text-[11px] text-[var(--brand-primary)] font-mono">
                    {meQuery.data.roleKey}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>
        <div className="flex-1 p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--background)]" />}>
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  );
}
