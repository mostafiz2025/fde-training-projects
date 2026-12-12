'use client';

import type { ReactNode } from 'react';
import { useState } from 'react';
import { useLoad } from '@/lib/use-load';
import type { LeaveRequest, Page } from '@/lib/types';
import { SearchBox, Select } from './ListControls';
import { Pager } from './Pager';
import { RequestCard } from './RequestCard';

const STATUSES = [
  { value: '', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const SORTS = [
  { value: '-created_at', label: 'Newest sent' },
  { value: 'created_at', label: 'Oldest sent' },
  { value: 'start_date', label: 'Earliest start' },
  { value: '-start_date', label: 'Latest start' },
];

interface Props {
  scope: 'mine' | 'to-decide' | 'team' | 'all';
  /** What to say when there is nothing at all. */
  empty: ReactNode;
}

export function RequestList({ scope, empty }: Props) {
  const [filters, setFilters] = useState({ status: '', sort: '-created_at', search: '', page: 1 });
  const query = new URLSearchParams({ scope, ...filters, page: String(filters.page) });
  const { data, error, reload } = useLoad<Page<LeaveRequest>>(`/leave-requests?${query}`);
  const change = (next: Partial<typeof filters>) => setFilters({ ...filters, page: 1, ...next });
  const filtered = filters.status !== '' || filters.search !== '';

  return (
    <section aria-label="Requests">
      <div className="controls">
        {scope !== 'mine' && <SearchBox value={filters.search} onChange={(search) => change({ search })} />}
        <Select label="Status" value={filters.status} choices={STATUSES} onChange={(status) => change({ status })} />
        <Select label="Sort by" value={filters.sort} choices={SORTS} onChange={(sort) => change({ sort })} />
      </div>
      {error && <p className="error" role="alert">{error.message}</p>}
      {!data && !error && <p>Loading…</p>}
      {data?.total === 0 && <p className="empty">{filtered ? 'Nothing matches. Change the status or the name.' : empty}</p>}
      {data && (
        <>
          <ul className="cards">
            {data.items.map((request) => (
              <RequestCard key={request.id} request={request} showName={scope !== 'mine'} readOnly={scope === 'team' || scope === 'all'} onChanged={reload} />
            ))}
          </ul>
          <Pager page={data.page} pageSize={data.page_size} total={data.total} onPage={(page) => change({ page })} />
        </>
      )}
    </section>
  );
}
