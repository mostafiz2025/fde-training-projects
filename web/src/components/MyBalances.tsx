'use client';

import { useLoad } from '@/lib/use-load';
import type { LeaveType, Page, PersonBalances } from '@/lib/types';
import { BalanceFigures } from './BalanceFigures';

/** The signed-in person's own days, with the yearly allowance beside each. */
export function MyBalances() {
  const { data, error } = useLoad<Page<PersonBalances>>('/balances?scope=mine');
  const { data: types } = useLoad<LeaveType[]>('/leave-types');
  const mine = data?.items[0];
  return (
    <section aria-label="Balances" className="my-balances">
      {error && <p className="error" role="alert">{error.message}</p>}
      {!data && !error && <p>Loading…</p>}
      {mine && (
        <>
          <h2>Days left in {mine.year}</h2>
          <BalanceFigures balances={mine.balances} types={types} />
        </>
      )}
    </section>
  );
}
