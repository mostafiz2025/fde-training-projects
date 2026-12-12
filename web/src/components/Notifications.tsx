'use client';

import Link from 'next/link';
import { showDate, showTime } from '@/lib/format';
import { useLoad } from '@/lib/use-load';
import type { LeaveRequest, Page, User } from '@/lib/types';

function Waiting() {
  const { data } = useLoad<Page<LeaveRequest>>('/leave-requests?scope=to-decide&status=PENDING&page_size=1');
  if (!data?.total) return null;
  return (
    <p className="notice">
      {data.total === 1 ? '1 request waits' : `${data.total} requests wait`} for your decision.{' '}
      <Link href="/decide">Open the list</Link>
    </p>
  );
}

const decidedAt = (request: LeaveRequest) => request.decision?.decided_at ?? '';

/** Decisions on my own requests, newest first. Read from the requests; nothing extra is stored. */
function Decisions() {
  const { data, error } = useLoad<Page<LeaveRequest>>('/leave-requests?scope=mine&page_size=100');
  if (error) return <p className="error" role="alert">{error.message}</p>;
  if (!data) return <p>Loading…</p>;
  const decided = data.items.filter((request) => request.decision).sort((a, b) => decidedAt(b).localeCompare(decidedAt(a)));
  if (decided.length === 0) {
    return <p className="empty">No notifications yet. You see one here when your request is approved or rejected.</p>;
  }
  return (
    <ul className="cards">
      {decided.map((request) => (
        <li className="card" key={request.id}>
          <p>
            <span className={`status status-${request.status.toLowerCase()}`}>
              {request.status === 'APPROVED' ? 'Approved' : 'Rejected'}
            </span>{' '}
            Your {request.leave_type.name} leave, {showDate(request.start_date)} to {showDate(request.end_date)}.
          </p>
          <p>
            {request.decision?.decided_by} on {showTime(decidedAt(request))}: {request.decision?.comment}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function Notifications() {
  const { data: user } = useLoad<User>('/auth/me');
  return (
    <>
      <h1>Notifications</h1>
      {user && user.role !== 'EMPLOYEE' && <Waiting />}
      <Decisions />
    </>
  );
}
