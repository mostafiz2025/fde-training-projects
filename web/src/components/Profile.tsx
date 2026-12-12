'use client';

import { useLoad } from '@/lib/use-load';
import type { Role, User } from '@/lib/types';

const ROLE: Record<Role, string> = { EMPLOYEE: 'Employee', LINE_MANAGER: 'Line manager', HR_OFFICER: 'HR officer' };

export function Profile() {
  const { data: user, error } = useLoad<User>('/auth/me');
  return (
    <>
      <h1>Profile</h1>
      {error && <p className="error" role="alert">{error.message}</p>}
      {!user && !error && <p>Loading…</p>}
      {user && (
        <div className="card">
          <dl className="details">
            <dt>Name</dt>
            <dd>{user.name}</dd>
            <dt>Email</dt>
            <dd>{user.email}</dd>
            <dt>Role</dt>
            <dd>{ROLE[user.role]}</dd>
          </dl>
        </div>
      )}
    </>
  );
}
