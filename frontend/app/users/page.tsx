'use client';

import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import { api } from '@/lib/api';
import type { UserSummary } from '@/lib/types';

function UserTable({ token }: { token: string }) {
  const [users, setUsers] = useState<UserSummary[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .users(token)
      .then(setUsers)
      .catch((caught: Error) => setError(caught.message));
  }, [token]);

  if (error)
    return (
      <p role="alert" className="error">
        {error}
      </p>
    );
  if (!users) return <p className="muted">Loading…</p>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role.toLowerCase()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function UsersPage() {
  return (
    <Shell>
      {(session) =>
        session.user.role === 'OWNER' ? (
          <>
            <h1>Users</h1>
            <p className="muted">People who can sign in.</p>
            <UserTable token={session.token} />
          </>
        ) : (
          <p role="alert" className="error">
            You do not have access to this page.
          </p>
        )
      }
    </Shell>
  );
}
