'use client';

import { useState } from 'react';
import { days } from '@/lib/format';
import { useLoad } from '@/lib/use-load';
import type { Page, PersonBalances } from '@/lib/types';
import { SearchBox } from './ListControls';
import { Pager } from './Pager';

export function BalanceList({ scope }: { scope: 'mine' | 'team' | 'all' }) {
  const [filters, setFilters] = useState({ search: '', page: 1 });
  const query = new URLSearchParams({ scope, search: filters.search, page: String(filters.page) });
  const { data, error } = useLoad<Page<PersonBalances>>(`/balances?${query}`);
  const others = scope !== 'mine';

  return (
    <section aria-label="Balances">
      {others && <SearchBox value={filters.search} onChange={(search) => setFilters({ search, page: 1 })} />}
      {error && <p className="error" role="alert">{error.message}</p>}
      {!data && !error && <p>Loading…</p>}
      {data?.total === 0 && <p className="empty">No balances found. Try another name.</p>}
      {data && (
        <>
          <ul className="cards">
            {data.items.map((person) => (
              <li className="card" key={person.user.id}>
                <h3>
                  {others ? `${person.user.name}, days` : 'Days'} left in {person.year}
                </h3>
                <dl className="balances">
                  {person.balances.map((balance) => (
                    <div key={balance.leave_type.id}>
                      <dt>{balance.leave_type.name}</dt>
                      <dd>{days(balance.days_left)}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
          <Pager
            page={data.page}
            pageSize={data.page_size}
            total={data.total}
            onPage={(page) => setFilters({ ...filters, page })}
          />
        </>
      )}
    </section>
  );
}
