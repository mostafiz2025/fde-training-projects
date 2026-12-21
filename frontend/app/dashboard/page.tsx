'use client';

import { ArrowRight, CheckCircle2, CircleDot, Send, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';
import {
  describeValue,
  FIELD_LABELS,
  formatBdt,
  formatDate,
  formatDateTime,
  SOURCE_LABELS,
  STATUS_LABELS,
} from '@/lib/leads';
import type { ActivityEntry, Lead, LeadStatus, StageStats } from '@/lib/types';

const ICONS = { NEW: CircleDot, PROPOSAL_SENT: Send, WON: CheckCircle2, LOST: XCircle };
const TINT: Record<LeadStatus, string> = {
  NEW: 'var(--color-st-new)',
  PROPOSAL_SENT: 'var(--color-st-proposal)',
  WON: 'var(--color-st-won)',
  LOST: 'var(--color-st-lost)',
};

function Overview({ token, name }: { token: string; name: string }) {
  const [stats, setStats] = useState<StageStats[] | null>(null);
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [activity, setActivity] = useState<ActivityEntry[] | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setError('');
    Promise.all([api.stats(token), api.leadsPage(token, { pageSize: 8 }), api.activity(token)])
      .then(([statRows, leadRows, activityRows]) => {
        setStats(statRows);
        setLeads(leadRows.data);
        setActivity(activityRows);
      })
      .catch((caught: Error) => setError(caught.message));
  }, [token, attempt]);

  return (
    <>
      <section className="banner">
        <h1>Welcome, {name}</h1>
        <p className="muted">Track your leads and grow your business with Acme Blooms.</p>
      </section>
      {error ? (
        <p role="alert" className="error">
          {error}{' '}
          <button
            type="button"
            className="button button-ghost"
            onClick={() => setAttempt((n) => n + 1)}
          >
            Retry
          </button>
        </p>
      ) : null}
      {!stats && !error ? <p className="muted">Loading…</p> : null}
      {stats ? (
        <>
          <div className="kpis">
            {stats.map((row) => {
              const Icon = ICONS[row.status];
              return (
                <div key={row.status} className="kpi">
                  <div className="kpi-label">
                    <span className="kpi-icon" style={{ background: TINT[row.status] }}>
                      <Icon aria-hidden size={16} />
                    </span>
                    {STATUS_LABELS[row.status]}
                  </div>
                  <div className="kpi-count">{row.count}</div>
                  <div className="muted">{formatBdt(row.totalExpectedAmount)}</div>
                </div>
              );
            })}
          </div>
          <h2>Pipeline overview</h2>
          <div className="flow">
            {stats.slice(0, 2).map((row) => (
              <FlowStep key={row.status} row={row} arrow />
            ))}
            {stats.slice(2).map((row, index) => (
              <FlowStep key={row.status} row={row} arrow={index === 0} slash />
            ))}
          </div>
        </>
      ) : null}
      <section className="card" aria-label="Recent activity">
        <h2>Recent activity</h2>
        {activity && activity.length === 0 ? <p className="muted">No activity yet.</p> : null}
        <ol className="timeline">
          {(activity ?? []).map((entry) => (
            <li key={entry.id}>
              <Link href={`/leads/${entry.leadId}`}>{entry.customerName}</Link>{' '}
              {entry.kind === 'STATUS'
                ? `moved from ${STATUS_LABELS[entry.oldValue as LeadStatus]} to ${STATUS_LABELS[entry.newValue as LeadStatus]}`
                : `changed ${FIELD_LABELS[entry.field] ?? entry.field} from ${describeValue(entry.field, entry.oldValue)} to ${describeValue(entry.field, entry.newValue)}`}
              <div className="muted">
                {entry.changedBy.name} · {formatDateTime(entry.changedAt)}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="card">
        <div className="page-head">
          <h2>Recent leads</h2>
          <Link href="/leads" className="button button-ghost">
            View all
          </Link>
        </div>
        {leads && leads.length === 0 ? (
          <p className="muted">No leads yet. Add your first lead to start the pipeline.</p>
        ) : null}
        {leads && leads.length > 0 ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Source</th>
                  <th className="num">Expected amount</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {leads.slice(0, 8).map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <Link href={`/leads/${lead.id}`}>{lead.customerName}</Link>
                    </td>
                    <td>{lead.phone}</td>
                    <td>
                      <span className="badge badge-source">{SOURCE_LABELS[lead.source]}</span>
                    </td>
                    <td className="num">{formatBdt(lead.expectedAmount)}</td>
                    <td>
                      <StatusBadge status={lead.status} waiting={lead.isWaiting} />
                    </td>
                    <td>{formatDate(lead.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </>
  );
}

function FlowStep({ row, arrow, slash }: { row: StageStats; arrow: boolean; slash?: boolean }) {
  return (
    <>
      <div className="flow-step" style={{ background: TINT[row.status] }}>
        <strong>{STATUS_LABELS[row.status]}</strong>
        <div>
          {row.count} leads · {formatBdt(row.totalExpectedAmount)}
        </div>
      </div>
      {arrow ? <ArrowRight aria-hidden size={18} /> : null}
      {slash && !arrow ? null : null}
    </>
  );
}

export default function DashboardPage() {
  return <Shell>{(session) => <Overview token={session.token} name={session.user.name} />}</Shell>;
}
