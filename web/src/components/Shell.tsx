'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { api } from '@/lib/api';
import { useLoad } from '@/lib/use-load';
import { ROLE_NAME } from '@/lib/types';
import type { LeaveRequest, Page, Role, User } from '@/lib/types';
import { Icon, IconName } from './Icon';

const PAGES: { href: string; label: string; icon: IconName; roles?: Role[] }[] = [
  { href: '/', label: 'My balances', icon: 'balance' },
  { href: '/apply', label: 'Apply for leave', icon: 'apply' },
  { href: '/requests', label: 'My requests', icon: 'requests' },
  { href: '/decide', label: 'Requests to decide', icon: 'decide', roles: ['LINE_MANAGER', 'HR_OFFICER'] },
  { href: '/team', label: 'Team records', icon: 'records', roles: ['LINE_MANAGER'] },
  { href: '/all', label: 'All records', icon: 'records', roles: ['HR_OFFICER'] },
  { href: '/notifications', label: 'Notifications', icon: 'bell' },
  { href: '/profile', label: 'Profile', icon: 'person' },
  { href: '/settings', label: 'Settings', icon: 'settings' },
];

const allowed = (role: Role, roles?: Role[]) => !roles || roles.includes(role);

/** How many requests wait for this person, shown beside Notifications. */
function WaitingCount() {
  const { data } = useLoad<Page<LeaveRequest>>('/leave-requests?scope=to-decide&status=PENDING&page_size=1');
  if (!data?.total) return null;
  return (
    <span className="badge" aria-label={`${data.total} waiting`}>
      {data.total}
    </span>
  );
}

/** The header and navigation of a signed-in page. The server still checks every call. */
function SignedIn({ children, path }: { children: ReactNode; path: string }) {
  const router = useRouter();
  const { data: user, error } = useLoad<User>('/auth/me');
  const signedOut = error?.status === 401;

  useEffect(() => {
    if (signedOut) router.replace('/login');
  }, [signedOut, router]);

  if (error && !signedOut) return <p className="error" role="alert">{error.message}</p>;
  if (!user) return <p>Loading…</p>;

  async function signOut() {
    await api('/auth/logout', {}).catch(() => undefined);
    // Leaving the signed-in pages drops everything that was loaded for this user.
    router.replace('/login');
  }

  const page = PAGES.find((item) => item.href === path);
  return (
    <>
      <header>
        <div className="topbar">
          <p className="brand">Acme Textiles leave</p>
          <div className="who">
            <span className="initial" aria-hidden="true">
              {[...user.name][0]}
            </span>
            <p>
              <span>{user.name}</span>
              <small>{ROLE_NAME[user.role]}</small>
            </p>
            <button type="button" className="secondary" onClick={signOut}>
              Sign out
            </button>
          </div>
        </div>
        <nav aria-label="Main">
          {PAGES.filter((item) => allowed(user.role, item.roles)).map((item) => (
            <Link key={item.href} href={item.href} aria-current={item.href === path ? 'page' : undefined}>
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.href === '/notifications' && user.role !== 'EMPLOYEE' && <WaitingCount />}
            </Link>
          ))}
        </nav>
      </header>
      <main>{page && !allowed(user.role, page.roles) ? <p>You may not see this page.</p> : children}</main>
    </>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  if (path === '/login') return <main className="auth">{children}</main>;
  return (
    <SignedIn key={path} path={path}>
      {children}
    </SignedIn>
  );
}
