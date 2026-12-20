'use client';

import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Shell from '@/components/Shell';
import StatusBadge from '@/components/StatusBadge';
import { api, type Session } from '@/lib/api';
import {
  changedFields,
  describeValue,
  FIELD_LABELS,
  formFromLead,
  formatBdt,
  formatDate,
  formatDateTime,
  isClosed,
  nextStatuses,
  SOURCE_LABELS,
  STATUS_LABELS,
} from '@/lib/leads';
import type {
  EditEntry,
  EditForm,
  HistoryEntry,
  Lead,
  LeadSource,
  LeadStatus,
  UserSummary,
} from '@/lib/types';

function LeadDetails({ session, id }: { session: Session; id: string }) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState('');
  const [asking, setAsking] = useState<LeadStatus | null>(null);
  const [lostReason, setLostReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [edits, setEdits] = useState<EditEntry[]>([]);
  const [form, setForm] = useState<EditForm | null>(null);
  const [salespeople, setSalespeople] = useState<UserSummary[]>([]);
  const isOwner = session.user.role === 'OWNER';

  const load = useCallback(async () => {
    try {
      const [loaded, entries, edited] = await Promise.all([
        api.lead(session.token, id),
        api.history(session.token, id),
        api.edits(session.token, id),
      ]);
      setLead(loaded);
      setHistory(entries);
      setEdits(edited);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load the lead');
    }
  }, [session.token, id]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!isOwner) return;
    api
      .users(session.token)
      .then((users) => setSalespeople(users.filter((user) => user.role === 'SALESPERSON')))
      .catch(() => setSalespeople([]));
  }, [isOwner, session.token]);

  const nameOf = (userId: string | null) =>
    salespeople.find((user) => user.id === userId)?.name ?? userId ?? '—';

  function startEdit() {
    if (lead) setForm(formFromLead(lead, isOwner));
  }

  async function saveEdit(event: FormEvent) {
    event.preventDefault();
    if (!lead || !form) return;
    const body = changedFields(lead, form);
    if (Object.keys(body).length === 0) {
      setForm(null);
      return;
    }
    setError('');
    setBusy(true);
    try {
      await api.updateLead(session.token, id, body);
      setForm(null);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the changes');
    } finally {
      setBusy(false);
    }
  }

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
          <dt>Last status change</dt>
          <dd>{formatDateTime(lead.statusChangedAt)}</dd>
          {lead.lostReason ? (
            <>
              <dt>Lost reason</dt>
              <dd>{lead.lostReason}</dd>
            </>
          ) : null}
        </dl>
        {!isClosed(lead.status) && !form ? (
          <div className="actions">
            <button type="button" className="button button-ghost" onClick={startEdit}>
              Edit details
            </button>
          </div>
        ) : null}
        {lead.isWaiting ? (
          <p className="notice">This lead has had no status change for 7 days or more.</p>
        ) : null}
      </section>

      {form ? (
        <section className="card">
          <h2>Edit details</h2>
          <form className="form" onSubmit={saveEdit}>
            <label className="field">
              <span>Customer name</span>
              <input
                value={form.customerName}
                onChange={(event) => setForm({ ...form, customerName: event.target.value })}
                maxLength={120}
                required
              />
            </label>
            <label className="field">
              <span>Phone</span>
              <input
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                maxLength={30}
                required
              />
            </label>
            <label className="field">
              <span>Source</span>
              <select
                value={form.source}
                onChange={(event) => setForm({ ...form, source: event.target.value as LeadSource })}
              >
                {(Object.keys(SOURCE_LABELS) as LeadSource[]).map((source) => (
                  <option key={source} value={source}>
                    {SOURCE_LABELS[source]}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Expected amount (taka)</span>
              <input
                value={form.expectedAmount}
                onChange={(event) => setForm({ ...form, expectedAmount: event.target.value })}
                inputMode="decimal"
                pattern="\d{1,10}(\.\d{1,2})?"
                title="Up to 10 digits and 2 decimals, for example 50000.50"
                required
              />
            </label>
            {isOwner ? (
              <label className="field">
                <span>Assigned salesperson</span>
                <select
                  value={form.assignedToId}
                  onChange={(event) => setForm({ ...form, assignedToId: event.target.value })}
                >
                  {salespeople.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <label className="field">
              <span>Note</span>
              <textarea
                value={form.note}
                onChange={(event) => setForm({ ...form, note: event.target.value })}
                maxLength={1000}
                rows={3}
              />
            </label>
            <div className="actions">
              <button type="submit" className="button" disabled={busy}>
                Save changes
              </button>
              <button type="button" className="button button-ghost" onClick={() => setForm(null)}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      ) : null}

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

      <section className="card">
        <h2>Edits</h2>
        {edits.length === 0 ? (
          <p className="muted">No details have been edited.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Who</th>
                  <th>Field</th>
                  <th>From</th>
                  <th>To</th>
                </tr>
              </thead>
              <tbody>
                {edits.map((edit) => {
                  const show = (value: string | null) =>
                    edit.field === 'assignedToId'
                      ? nameOf(value)
                      : describeValue(edit.field, value);
                  return (
                    <tr key={edit.id}>
                      <td>{formatDateTime(edit.changedAt)}</td>
                      <td>{edit.changedBy.name}</td>
                      <td>{FIELD_LABELS[edit.field] ?? edit.field}</td>
                      <td>{show(edit.oldValue)}</td>
                      <td>{show(edit.newValue)}</td>
                    </tr>
                  );
                })}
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
