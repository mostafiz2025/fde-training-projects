'use client';

import { useState } from 'react';
import { api, ApiError, toApiError } from '@/lib/api';
import { days, showDate, showTime } from '@/lib/format';
import type { LeaveRequest } from '@/lib/types';
import { Field } from './Field';

interface Props {
  request: LeaveRequest;
  showName: boolean;
  readOnly?: boolean;
  onChanged: () => void;
}

const STATUS_LABEL = { PENDING: 'Pending', APPROVED: 'Approved', REJECTED: 'Rejected', CANCELLED: 'Cancelled' };

export function RequestCard({ request, showName, readOnly = false, onChanged }: Props) {
  const [comment, setComment] = useState('');
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const { id, decision } = request;

  async function act(action: 'approve' | 'reject' | 'cancel') {
    setBusy(true);
    setError(undefined);
    try {
      await api(`/leave-requests/${id}/${action}`, action === 'cancel' ? {} : { comment });
      onChanged();
    } catch (failure) {
      setError(toApiError(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="card">
      <h2>
        {showName && <span>{request.requester.name}: </span>}
        {request.leave_type.name}, {showDate(request.start_date)} to {showDate(request.end_date)}
      </h2>
      <p>
        <span className={`status status-${request.status.toLowerCase()}`}>{STATUS_LABEL[request.status]}</span>{' '}
        {days(request.working_days)}. Sent {showTime(request.created_at)}.
      </p>
      <p>Reason: {request.reason}</p>
      {decision && (
        <p>
          {decision.decided_by} on {showTime(decision.decided_at)}: {decision.comment}
        </p>
      )}
      {!readOnly && request.can_decide && (
        <>
          <Field label="Comment" id={`comment-${id}`} error={error?.field('comment')}>
            <textarea rows={2} value={comment} onChange={(event) => setComment(event.target.value)} />
          </Field>
          <div className="actions">
            <button type="button" disabled={busy} onClick={() => act('approve')}>
              Approve
            </button>
            <button type="button" className="secondary" disabled={busy} onClick={() => act('reject')}>
              Reject
            </button>
          </div>
        </>
      )}
      {!readOnly && request.can_cancel && (
        <button type="button" className="secondary" disabled={busy} onClick={() => act('cancel')}>
          Cancel request
        </button>
      )}
      {request.can_download_letter && (
        <a className="button" href={`/api/leave-requests/${id}/letter`} download="leave-letter.pdf">
          Download letter
        </a>
      )}
      {error && !error.field('comment') && (
        <p className="error" role="alert">
          {error.message}
        </p>
      )}
    </li>
  );
}
