'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { formatBdt, formatDate, SOURCE_LABELS, STAGES, STATUS_LABELS } from '@/lib/leads';
import type { Lead, LeadSource, LeadStatus } from '@/lib/types';

function LeadList({ token }: { token: string }) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<LeadStatus | ''>('');
  const [source, setSource] = useState<LeadSource | ''>('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get('search') ?? '';
    setSearch(initial);
    setQuery(initial);
  }, []);

  useEffect(() => {
    setError('');
    api
      .leads(token, query)
      .then(setLeads)
      .catch((caught: Error) => setError(caught.message));
  }, [token, query, attempt]);

  const shown = (leads ?? []).filter(
    (lead) => (!status || lead.status === status) && (!source || lead.source === source),
  );

  return (
    <>
      <form
        className="search"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(search.trim());
        }}
      >
        <input
          type="search"
          placeholder="Search by customer name or phone"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search leads"
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value as LeadStatus | '')}
        >
          <option value="">All statuses</option>
          {STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {STATUS_LABELS[stage]}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by source"
          value={source}
          onChange={(e) => setSource(e.target.value as LeadSource | '')}
        >
          <option value="">All sources</option>
          {(Object.keys(SOURCE_LABELS) as LeadSource[]).map((key) => (
            <option key={key} value={key}>
              {SOURCE_LABELS[key]}
            </option>
          ))}
        </select>
        <button type="submit" className="button">
          Search
        </button>
      </form>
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
      {!leads ? <p className="muted">Loading…</p> : null}
      {leads && shown.length === 0 ? (
        <p className="muted">No leads found. Try another search or add a new lead.</p>
      ) : null}
      {leads && shown.length > 0 ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Source</th>
                <th>Status</th>
                <th className="num">Expected amount</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <Link href={`/leads/${lead.id}`}>{lead.customerName}</Link>
                  </td>
                  <td>{lead.phone}</td>
                  <td>
                    <span className="badge badge-source">{SOURCE_LABELS[lead.source]}</span>
                  </td>
                  <td>
                    <StatusBadge status={lead.status} waiting={lead.isWaiting} />
                  </td>
                  <td className="num">{formatBdt(lead.expectedAmount)}</td>
                  <td>{formatDate(lead.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}

export default function LeadsPage() {
  return (
    <Shell>
      {(session) => (
        <>
          <div className="page-head">
            <h1>Leads</h1>
            <Link href="/leads/new" className="button">
              Add New Lead
            </Link>
          </div>
          <p className="muted">Manage customer enquiries and sales opportunities. Newest first.</p>
          <LeadList token={session.token} />
        </>
      )}
    </Shell>
  );
}
