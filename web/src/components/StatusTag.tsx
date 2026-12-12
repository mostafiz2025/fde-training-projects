import type { LeaveRequest } from '@/lib/types';

const LABEL = { PENDING: 'Pending', APPROVED: 'Approved', REJECTED: 'Rejected', CANCELLED: 'Cancelled' };

export function StatusTag({ status }: { status: LeaveRequest['status'] }) {
  return <span className={`status status-${status.toLowerCase()}`}>{LABEL[status]}</span>;
}
