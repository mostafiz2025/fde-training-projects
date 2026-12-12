'use client';

import type { ChangeEvent, FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { api, ApiError, toApiError } from '@/lib/api';
import { days } from '@/lib/format';
import type { LeaveType } from '@/lib/types';
import { Field } from './Field';

interface Preview {
  working_days: number;
  balance_left: number;
}

const EMPTY = { leave_type: '', start_date: '', end_date: '', reason: '' };

/** Asks the server for the days and balance as soon as type and both dates are picked. */
function usePreview({ leave_type, start_date, end_date }: typeof EMPTY) {
  const key = leave_type && start_date && end_date ? `${leave_type}|${start_date}|${end_date}` : '';
  const [result, setResult] = useState<{ key: string; preview?: Preview; error?: ApiError }>({ key: '' });

  useEffect(() => {
    if (!key) return;
    let current = true;
    const [type, start, end] = key.split('|');
    api<Preview>('/leave-requests/preview', { leave_type: type, start_date: start, end_date: end })
      .then((preview) => current && setResult({ key, preview }))
      .catch((error) => current && setResult({ key, error: toApiError(error) }));
    return () => {
      current = false;
    };
  }, [key]);

  return key && result.key === key ? result : { preview: undefined, error: undefined };
}

function PreviewLine({ preview }: { preview?: Preview }) {
  if (!preview) return null;
  return (
    <p className={preview.balance_left < 0 ? 'error' : 'preview'} role="status">
      {preview.balance_left < 0
        ? `${days(preview.working_days)}. This needs more days than you have left.`
        : `${preview.working_days} working ${preview.working_days === 1 ? 'day' : 'days'} · ${days(preview.balance_left)} left after this`}
    </p>
  );
}

export function ApplyForm({ types, onSent }: { types: LeaveType[]; onSent: () => void }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<ApiError>();
  const [busy, setBusy] = useState(false);
  const { preview, error: previewError } = usePreview(form);
  const message = (field: string) => error?.field(field) ?? previewError?.field(field);
  const bind = (field: keyof typeof EMPTY) => ({
    value: form[field],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setError(undefined);
      setForm({ ...form, [field]: event.target.value });
    },
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(undefined);
    try {
      await api('/leave-requests', form);
      onSent();
    } catch (failure) {
      setError(toApiError(failure));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <Field label="Leave type" id="leave_type" error={message('leave_type')}>
        <select {...bind('leave_type')}>
          <option value="">Choose…</option>
          {types.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
      </Field>
      <div className="pair">
        <Field label="Start date" id="start_date" error={message('start_date')}>
          <input type="date" {...bind('start_date')} />
        </Field>
        <Field label="End date" id="end_date" error={message('end_date')}>
          <input type="date" {...bind('end_date')} />
        </Field>
      </div>
      {!error?.field('end_date') && <PreviewLine preview={preview} />}
      <Field label="Reason" id="reason" error={message('reason')}>
        <textarea rows={3} {...bind('reason')} />
      </Field>
      {error && error.errors.length === 0 && <p className="error" role="alert">{error.message}</p>}
      <button type="submit" disabled={busy}>
        Send request
      </button>
    </form>
  );
}
