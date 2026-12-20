import { STATUS_LABELS } from '@/lib/leads';
import type { LeadStatus } from '@/lib/types';

export default function StatusBadge({
  status,
  waiting = false,
}: {
  status: LeadStatus;
  waiting?: boolean;
}) {
  return (
    <span className="badges">
      <span className={`badge badge-${status.toLowerCase().replace('_', '-')}`}>
        {STATUS_LABELS[status]}
      </span>
      {waiting ? <span className="badge badge-waiting">Waiting</span> : null}
    </span>
  );
}
