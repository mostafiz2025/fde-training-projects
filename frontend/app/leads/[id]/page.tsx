'use client';

import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Shell from '@/components/Shell';
import StatusBadge from '@/components/StatusBadge';
import { api, type Session } from '@/lib/api';
import {
  formatBdt,
  formatDate,
  formatDateTime,
  isClosed,
  nextStatuses,
  SOURCE_LABELS,
  STATUS_LABELS,
} from '@/lib/leads';
import type { HistoryEntry, Lead, LeadStatus } from '@/lib/types';

function LeadDetails({ session, id }: { session: Session; id: string }) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState('');
  const [asking, setAsking] = useState<LeadStatus | null>(null);
  const [lostReason, setLostReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [loaded, entries] = await Promise.all([
        api.lead(session.token, id),
        api.history(session.token, id),
      ]);
      setLead(loaded);
      setHistory(entries);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load the lead');
    }
  }, [session.token, id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function move(status: LeadStatus, reason?: string) {
    setError('');
    setBusy(true);
    try {
      await api.changeStatus(session.token, id, status, reason);
      setAsking(null);
      setLostReason('');
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not change the status');
    } finally {
      setBusy(false);
    }
  }

  function submitLost(event: FormEvent) {
    event.preventDefault();
    void move('LOST', lostReason);
  }

  if (!lead) {
    return error ? (
      <p role="alert" className="error">
        {error}
      </p>
    ) : (
      <p className="muted">Loading…</p>
    );
  }

  const moves = nextStatuses(lead.status);

  return (
    <>
      <div className="page-head">
        <h1>{lead.customerName}</h1>
        <StatusBadge status={lead.status} waiting={lead.isWaiting} />
      </div>

      <section className="card">
        <dl className="details">
          <dt>Phone</dt>
          <dd>{lead.phone}</dd>
          <dt>Source</dt>
          <dd>{SOURCE_LABELS[lead.source]}</dd>
          <dt>Expected amount</dt>
          <dd>{formatBdt(lead.expectedAmount)}</dd>
          <dt>Note</dt>
          <dd>{lead.note || '—'}</dd>
          <dt>Created</dt>
          <dd>{formatDate(lead.createdAt)}</dd>
          <dt>Last updated</dt>
          <dd>{formatDateTime(lead.updatedAt)}</dd>
          {lead.lostReason ? (
            <>
              <dt>Lost reason</dt>
              <dd>{lead.lostReason}</dd>
            </>
          ) : null}
        </dl>
        {lead.isWaiting ? (
          <p className="notice">Nobody has updated this lead for 7 days or more.</p>
        ) : null}
      </section>

      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : null}

      <section className="card">
        <h2>Pipeline</h2>
        {isClosed(lead.status) ? (
          <p className="muted">This lead is closed. It cannot be changed or reopened.</p>
        ) : asking === 'LOST' ? (
          <form className="form" onSubmit={submitLost}>
            <label className="field">
              <span>Why was this lead lost?</span>
              <input
                value={lostReason}
                onChange={(event) => setLostReason(event.target.value)}
                maxLength={500}
                required
              />
            </label>
            <div className="actions">
              <button type="submit" className="button button-danger" disabled={busy}>
                Mark as lost
              </button>
              <button type="button" className="button button-ghost" onClick={() => setAsking(null)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="actions">
            {moves.map((status) => (
              <button
                key={status}
                type="button"
                className={status === 'LOST' ? 'button button-danger' : 'button'}
                disabled={busy}
                onClick={() => (status === 'LOST' ? setAsking('LOST') : void move(status))}
              >
                Move to {STATUS_LABELS[status]}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h2>History</h2>
        {history.length === 0 ? (
          <p className="muted">No status changes yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Who</th>
                  <th>Change</th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry) => (
                  <tr key={entry.id}>
                    <td>{formatDateTime(entry.changedAt)}</td>
                    <td>{entry.changedBy.name}</td>
                    <td>
                      {STATUS_LABELS[entry.oldStatus]} → {STATUS_LABELS[entry.newStatus]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}

export default function LeadPage() {
  const params = useParams<{ id: string }>();
  return <Shell>{(session) => <LeadDetails session={session} id={params.id} />}</Shell>;
}
