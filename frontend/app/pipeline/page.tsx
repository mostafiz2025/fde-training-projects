'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';
import {
  formatBdt,
  isClosed,
  nextStatuses,
  SOURCE_LABELS,
  STAGES,
  STATUS_LABELS,
} from '@/lib/leads';
import type { Lead, LeadStatus } from '@/lib/types';

function Board({ token }: { token: string }) {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(() => {
    setError('');
    api
      .allLeads(token)
      .then(setLeads)
      .catch((caught: Error) => setError(caught.message));
  }, [token]);

  useEffect(load, [load]);

  async function move(lead: Lead, status: LeadStatus) {
    let reason: string | undefined;
    if (status === 'LOST') {
      reason = window.prompt(`Why was ${lead.customerName} lost? (required)`)?.trim();
      if (!reason) return;
    }
    setBusy(lead.id);
    try {
      await api.changeStatus(token, lead.id, status, reason);
      load();
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setBusy('');
    }
  }

  if (error)
    return (
      <p role="alert" className="error">
        {error}{' '}
        <button type="button" className="button button-ghost" onClick={load}>
          Retry
        </button>
      </p>
    );
  if (!leads) return <p className="muted">Loading…</p>;

  return (
    <div className="board">
      {STAGES.map((stage) => {
        const inStage = leads.filter((lead) => lead.status === stage);
        return (
          <section key={stage} className="column" aria-label={STATUS_LABELS[stage]}>
            <h2>
              {STATUS_LABELS[stage]} <span className="muted">({inStage.length})</span>
            </h2>
            {inStage.length === 0 ? <p className="muted">No leads here.</p> : null}
            {inStage.map((lead) => (
              <div key={lead.id} className="lead-card">
                <Link href={`/leads/${lead.id}`}>
                  <strong>{lead.customerName}</strong>
                </Link>
                <div>{lead.phone}</div>
                <div>
                  {formatBdt(lead.expectedAmount)}{' '}
                  <span className="badge badge-source">{SOURCE_LABELS[lead.source]}</span>
                </div>
                <StatusBadge status={lead.status} waiting={lead.isWaiting} />
                {isClosed(lead.status) ? null : (
                  <div className="actions" style={{ marginTop: '0.5rem' }}>
                    {nextStatuses(lead.status).map((next) => (
                      <button
                        key={next}
                        type="button"
                        className="button button-ghost"
                        disabled={busy === lead.id}
                        onClick={() => move(lead, next)}
                      >
                        Move to {STATUS_LABELS[next]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}

export default function PipelinePage() {
  return (
    <Shell>
      {(session) => (
        <>
          <h1>Pipeline</h1>
          <p className="muted">Leads by stage. Closed leads cannot be moved.</p>
          <Board token={session.token} />
        </>
      )}
    </Shell>
  );
}
