'use client';

import { Suspense, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  Building2,
  ChevronRight,
  FolderKanban,
  Layers,
  LogOut,
  Menu,
  Navigation,
  Shield,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ApiResponse } from '@/types/api';

interface SessionUser {
  userId: string;
  email: string;
  fullName: string;
  roleKey: string;
}

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [{ href: '/dashboard', label: 'Dashboard', icon: BarChart3 }],
  },
  {
    title: 'Operations',
    items: [
      { href: '/projects', label: 'Projects', icon: FolderKanban },
      { href: '/fieldsnap', label: 'FieldSnap', icon: Navigation },
    ],
  },
  {
    title: 'Finance',
    items: [
      { href: '/budget', label: 'BudgetTrack', icon: Wallet },
      { href: '/vendors', label: 'Vendors', icon: Building2 },
    ],
  },
  {
    title: 'Administration',
    items: [
      { href: '/settings/users', label: 'Users', icon: Users },
      { href: '/settings/roles', label: 'Roles & Access', icon: Shield },
    ],
  },
];

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
}

function SidebarNav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex flex-col h-full bg-[#1e103c] text-slate-200">
      <div className="h-16 px-5 flex items-center gap-3 border-b border-white/10">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-cyan-500 flex items-center justify-center shadow-sm">
          <Layers className="h-5 w-5 text-white" />
        </div>
        <div>
          <div className="text-sm font-bold tracking-wide text-white">BRIMPACS</div>
          <div className="text-[10px] font-medium uppercase tracking-widest text-cyan-300">
            Project &amp; Budget
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-purple-300/60">
              {group.title}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? 'bg-[var(--brand-primary)] text-white shadow-sm'
                        : 'text-purple-100/80 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className={`h-4 w-4 ${active ? 'text-cyan-300' : 'text-purple-300/80'}`} />
                      {item.label}
                    </span>
                    {active && <ChevronRight className="h-3.5 w-3.5 text-cyan-300" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 text-[11px] text-purple-200/70">
        BRIMPACS Governance v0.9
      </div>
    </div>
  );
}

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

  const pageLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => pathname.startsWith(i.href))?.label ||
    'Workspace';

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarNav pathname={pathname} />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-64 h-full shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-purple-200 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarNav pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-400 hidden sm:inline">BRIMPACS</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900">{pageLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {meQuery.data ? (
              <>
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-full bg-[var(--brand-lavender)] text-[var(--brand-primary)] flex items-center justify-center text-xs font-bold">
                    {getInitials(meQuery.data.fullName)}
                  </div>
                  <div className="hidden sm:block text-right">
                    <div className="text-xs font-semibold text-slate-900 leading-tight">
                      {meQuery.data.fullName}
                    </div>
                    <Badge variant="purple" className="mt-0.5 px-1.5 py-0 text-[10px]">
                      {meQuery.data.roleKey}
                    </Badge>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Button>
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

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f1f5f9]" />}>
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  );
}
