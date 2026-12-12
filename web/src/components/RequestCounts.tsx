'use client';

import { useLoad } from '@/lib/use-load';
import type { LeaveRequest, Page } from '@/lib/types';

function Count({ status, label }: { status: string; label: string }) {
  const { data } = useLoad<Page<LeaveRequest>>(`/leave-requests?scope=mine&status=${status}&page_size=1`);
  return (
    <div>
      <dt>{label}</dt>
      <dd>{data?.total ?? '…'}</dd>
    </div>
  );
}

export function RequestCounts() {
  return (
    <div className="card">
      <dl className="balances">
        <Count status="PENDING" label="Pending" />
        <Count status="APPROVED" label="Approved" />
        <Count status="REJECTED" label="Rejected" />
      </dl>
    </div>
  );
}
