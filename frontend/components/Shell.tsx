'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { clearSession, loadSession, type Session } from '@/lib/api';

/** Page frame: requires a login, shows the menu and the logged-in user. */
export default function Shell({ children }: { children: (session: Session) => ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>(null);
  const [checked, setChecked] = useState(false);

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

  const links = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/leads', label: 'Leads' },
    { href: '/leads/new', label: 'New lead' },
  ];

  return (
    <div className="shell">
      <header className="topbar">
        <strong className="brand">Acme Blooms CRM</strong>
        <nav className="menu" aria-label="Main">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={pathname === link.href ? 'menu-link menu-link-active' : 'menu-link'}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="who">
          <span>
            {session.user.name} <span className="role-tag">{session.user.role.toLowerCase()}</span>
          </span>
          <button type="button" className="button button-ghost" onClick={logout}>
            Log out
          </button>
        </div>
      </header>
      <main className="content">{children(session)}</main>
    </div>
  );
}
