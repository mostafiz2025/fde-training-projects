'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import StatusBadge from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { formatBdt, formatDate, SOURCE_LABELS } from '@/lib/leads';
import type { Lead } from '@/lib/types';

function LeadList({ token }: { token: string }) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    api
      .leads(token, query)
      .then(setLeads)
      .catch((caught: Error) => setError(caught.message));
  }, [token, query]);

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
        <button type="submit" className="button">
          Search
        </button>
      </form>
      {error ? (
        <p role="alert" className="error">
          {error}
        </p>
      ) : null}
      {!leads ? <p className="muted">Loading…</p> : null}
      {leads && leads.length === 0 ? <p className="muted">No leads found.</p> : null}
      {leads && leads.length > 0 ? (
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
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <Link href={`/leads/${lead.id}`}>{lead.customerName}</Link>
                  </td>
                  <td>{lead.phone}</td>
                  <td>{SOURCE_LABELS[lead.source]}</td>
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
              New lead
            </Link>
          </div>
          <p className="muted">Newest first.</p>
          <LeadList token={session.token} />
        </>
      )}
    </Shell>
  );
}
