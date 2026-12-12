'use client';

import Link from 'next/link';
import { showDate } from '@/lib/format';
import { useLoad } from '@/lib/use-load';
import { ROLE_NAME } from '@/lib/types';
import type { Profile as Details } from '@/lib/types';
import { MyBalances } from './MyBalances';
import { PhoneForm } from './PhoneForm';
import { PhotoForm } from './PhotoForm';
import { RequestCounts } from './RequestCounts';

function rows(user: Details): [string, string][] {
  return [
    ['Email', user.email],
    ['Role', ROLE_NAME[user.role]],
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
          <MyBalances />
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
