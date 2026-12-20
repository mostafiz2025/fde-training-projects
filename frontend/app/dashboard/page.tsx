'use client';

import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { formatBdt } from '@/lib/leads';
import type { StageStats } from '@/lib/types';

function Stats({ token }: { token: string }) {
  const [stats, setStats] = useState<StageStats[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .stats(token)
      .then(setStats)
      .catch((caught: Error) => setError(caught.message));
  }, [token]);

  if (error)
    return (
      <p role="alert" className="error">
        {error}
      </p>
    );
  if (!stats) return <p className="muted">Loading…</p>;

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Status</th>
            <th className="num">Lead count</th>
            <th className="num">Total expected amount</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((row) => (
            <tr key={row.status}>
              <td>
                <StatusBadge status={row.status} />
              </td>
              <td className="num">{row.count}</td>
              <td className="num">{formatBdt(row.totalExpectedAmount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Shell>
      {(session) => (
        <>
          <h1>Dashboard</h1>
          <p className="muted">
            {session.user.role === 'OWNER'
              ? 'All leads in the shop, by pipeline stage.'
              : 'Your own leads, by pipeline stage.'}
          </p>
          <Stats token={session.token} />
        </>
      )}
    </Shell>
  );
}
