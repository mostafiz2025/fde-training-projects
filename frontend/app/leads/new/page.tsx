'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import Shell from '@/components/Shell';
import { api, type Session } from '@/lib/api';
import { SOURCE_LABELS } from '@/lib/leads';
import type { LeadSource, UserSummary } from '@/lib/types';

function NewLeadForm({ session }: { session: Session }) {
  const router = useRouter();
  const isOwner = session.user.role === 'OWNER';
  const [salespeople, setSalespeople] = useState<UserSummary[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [source, setSource] = useState<LeadSource>('PHONE');
  const [note, setNote] = useState('');
  const [expectedAmount, setExpectedAmount] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOwner) return;
    api
      .users(session.token)
      .then((users) => {
        const sales = users.filter((user) => user.role === 'SALESPERSON');
        setSalespeople(sales);
        setAssignedToId(sales[0]?.id ?? '');
      })
      .catch((caught: Error) => setError(caught.message));
  }, [isOwner, session.token]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const lead = await api.createLead(session.token, {
        customerName,
        phone,
        source,
        note: note || undefined,
        expectedAmount,
        assignedToId: isOwner ? assignedToId : undefined,
      });
      router.push(`/leads/${lead.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the lead');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <label className="field">
        <span>Customer name</span>
        <input
          value={customerName}
          onChange={(event) => setCustomerName(event.target.value)}
          maxLength={120}
          required
        />
      </label>
      <label className="field">
        <span>Phone number</span>
        <input
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="01711-000000"
          inputMode="tel"
          required
        />
      </label>
      <label className="field">
        <span>Where did it come from?</span>
        <select value={source} onChange={(event) => setSource(event.target.value as LeadSource)}>
          {(Object.keys(SOURCE_LABELS) as LeadSource[]).map((key) => (
            <option key={key} value={key}>
              {SOURCE_LABELS[key]}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Expected amount (BDT)</span>
        <input
          value={expectedAmount}
          onChange={(event) => setExpectedAmount(event.target.value)}
          placeholder="50000"
          inputMode="decimal"
          pattern="\d{1,10}(\.\d{1,2})?"
          title="A number with at most 2 decimals, for example 50000 or 50000.50"
          required
        />
      </label>
      {isOwner ? (
        <label className="field">
          <span>Salesperson in charge</span>
          <select
            value={assignedToId}
            onChange={(event) => setAssignedToId(event.target.value)}
            required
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
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={1000}
          rows={3}
        />
      </label>
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : null}
      <button type="submit" className="button" disabled={busy}>
        {busy ? 'Saving…' : 'Save lead'}
      </button>
    </form>
  );
}

export default function NewLeadPage() {
  return (
    <Shell>
      {(session) => (
        <>
          <h1>New lead</h1>
          <NewLeadForm session={session} />
        </>
      )}
    </Shell>
  );
}
