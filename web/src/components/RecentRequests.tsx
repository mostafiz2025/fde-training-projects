'use client';

import Link from 'next/link';
import { days, showDate } from '@/lib/format';
import { useLoad } from '@/lib/use-load';
import type { LeaveRequest, Page } from '@/lib/types';
import { StatusTag } from './StatusTag';

/** My last three requests, in short. The full list is on its own page. */
export function RecentRequests() {
  const { data, error } = useLoad<Page<LeaveRequest>>('/leave-requests?scope=mine&page_size=3');
  if (error) return <p className="error" role="alert">{error.message}</p>;
  if (!data) return <p>Loading…</p>;
  if (data.total === 0) return <p className="empty">Nothing sent yet. Your requests and their answers appear here.</p>;
  return (
    <ul className="rows">
      {data.items.map((request) => (
        <li key={request.id}>
          <span className={`dye dye-${request.leave_type.name.toLowerCase()}`}>{request.leave_type.name}</span>
          <span className="row-dates">
            {showDate(request.start_date)} to {showDate(request.end_date)}
          </span>
          <span className="row-days">{days(request.working_days)}</span>
          <StatusTag status={request.status} />
        </li>
      ))}
      <li>
        <Link href="/requests">See every request</Link>
      </li>
    </ul>
  );
}
