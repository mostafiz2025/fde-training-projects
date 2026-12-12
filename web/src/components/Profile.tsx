'use client';

import Link from 'next/link';
import { showDate } from '@/lib/format';
import { useLoad } from '@/lib/use-load';
import type { Profile as Details, Role } from '@/lib/types';
import { BalanceList } from './BalanceList';
import { PhoneForm } from './PhoneForm';
import { PhotoForm } from './PhotoForm';
import { RequestCounts } from './RequestCounts';

const ROLE: Record<Role, string> = { EMPLOYEE: 'Employee', LINE_MANAGER: 'Line manager', HR_OFFICER: 'HR officer' };

function rows(user: Details): [string, string][] {
  return [
    ['Email', user.email],
    ['Role', ROLE[user.role]],
    ['Department', user.department ?? 'Not set'],
    ['Joining date', user.joining_date ? showDate(user.joining_date) : 'Not set'],
    ['Line manager', user.manager ?? 'None'],
  ];
}

export function Profile() {
  const { data: user, error, reload } = useLoad<Details>('/profile');
  return (
    <>
      <h1>Profile</h1>
      {error && <p className="error" role="alert">{error.message}</p>}
      {!user && !error && <p>Loading…</p>}
      {user && (
        <>
          <div className="card">
            <PhotoForm name={user.name} hasPhoto={user.has_photo} onSaved={reload} />
            <h2>{user.name}</h2>
            <dl className="details">
              {rows(user).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <PhoneForm saved={user.phone ?? ''} />
          <h2>My leave balance</h2>
          <BalanceList scope="mine" />
          <h2>My requests</h2>
          <RequestCounts />
          <Link className="button" href="/settings">
            Change password
          </Link>
        </>
      )}
    </>
  );
}
