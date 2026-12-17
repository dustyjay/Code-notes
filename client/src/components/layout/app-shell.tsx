import { Link, useLocation } from 'react-router-dom';
import { BookOpen, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../../features/auth/auth-context';
import type { PropsWithChildren } from 'react';

export function AppShell({ children }: PropsWithChildren) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  console.log(user);
  const active = (href: string) =>
    pathname === href || pathname.startsWith(href + '/');
  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-line bg-white px-5 py-6">
        <Link
          to="/dashboard"
          className="mb-9 flex items-center gap-3 text-lg font-bold tracking-tight"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white">
            <BookOpen size={19} />
          </span>
          CodeNotes
        </Link>
        <div className="mb-3 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Workspace
        </div>
        <Link
          to="/dashboard"
          className={`mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${active('/dashboard') ? 'bg-indigo-50 text-brand font-semibold' : 'text-slate-600 hover:bg-slate-50'}`}
        >
          <LayoutDashboard size={17} /> Dashboard
        </Link>
        <div className="mt-auto border-t border-line pt-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
              {user?.name?.[0] ?? 'U'}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{user?.name}</div>
              <div className="truncate text-xs muted">{user?.email}</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="btn btn-ghost w-full justify-start"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
