'use client';

import {
  LayoutDashboard,
  Flower2,
  KanbanSquare,
  LogOut,
  Menu,
  Search,
  Users,
  UsersRound,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { clearSession, loadSession, type Session } from '@/lib/api';

/** Page frame: requires a login, shows the sidebar, the search bar and the logged-in user. */
export default function Shell({ children }: { children: (session: Session) => ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>(null);
  const [checked, setChecked] = useState(false);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const saved = loadSession();
    if (!saved) {
      router.replace('/login');
      return;
    }
    setSession(saved);
    setChecked(true);
  }, [router]);

  if (!checked || !session) return <p className="page-message">Loading…</p>;

  function logout() {
    clearSession();
    router.replace('/login');
  }

  const isOwner = session.user.role === 'OWNER';
  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/leads', label: 'Leads', icon: Users },
    { href: '/pipeline', label: 'Pipeline', icon: KanbanSquare },
    ...(isOwner ? [{ href: '/users', label: 'Users', icon: UsersRound }] : []),
  ];
  const initial = session.user.name.slice(0, 1).toUpperCase();

  return (
    <div className="shell">
      <aside className={open ? 'sidebar sidebar-open' : 'sidebar'}>
        <div className="sidebar-brand">
          <Flower2 aria-hidden size={26} />
          <span>
            Acme Blooms
            <span className="sidebar-tag">Flowers for Life</span>
          </span>
        </div>
        <nav className="menu" aria-label="Main">
          {links.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href || (href !== '/dashboard' && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={active ? 'menu-link menu-link-active' : 'menu-link'}
              >
                <Icon aria-hidden size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-user">
          <div className="flex items-center gap-2">
            <span className="avatar">{initial}</span>
            <span>
              {session.user.name}
              <span className="sidebar-tag">{session.user.role.toLowerCase()}</span>
            </span>
          </div>
          <button type="button" className="button button-ghost" onClick={logout}>
            <LogOut aria-hidden size={16} />
            Log out
          </button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <button
            type="button"
            className="button button-ghost menu-toggle"
            aria-label="Open menu"
            onClick={() => setOpen((value) => !value)}
          >
            <Menu aria-hidden size={18} />
          </button>
          <form
            className="topbar-search"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              router.push(`/leads?search=${encodeURIComponent(search.trim())}`);
            }}
          >
            <Search aria-hidden size={16} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or phone…"
              aria-label="Search leads"
            />
          </form>
          <div className="who">
            <span className="avatar">{initial}</span>
            <span className="who-name">
              {session.user.name}{' '}
              <span className="role-tag">{session.user.role.toLowerCase()}</span>
            </span>
          </div>
        </header>
        <main className="content">{children(session)}</main>
      </div>
    </div>
  );
}
